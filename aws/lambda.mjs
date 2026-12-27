// API da primeira versão da loja, em Node.js 24 no AWS Lambda.
// Busca os produtos na Fake Store API, converte os preços para reais e guarda no DynamoDB os produtos consultados.

import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, GetCommand, PutCommand } from '@aws-sdk/lib-dynamodb';

const FAKESTORE_API = process.env.FAKESTORE_API || 'https://fakestoreapi.com';
const TABLE_NAME = process.env.TABLE_NAME || 'Produtos';
const EXCHANGE_API = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';
const API_KEY = process.env.EXCHANGE_API_KEY;
const RATE_CACHE_TTL = 5 * 60 * 1000;
const PRODUCT_TTL = 24 * 60 * 60;

const docClient = DynamoDBDocumentClient.from(new DynamoDBClient({}));

// A cotação fica na memória entre uma chamada e outra; 5,50 vale até a primeira consulta
let cachedExchangeRate = 5.5;
let lastRateUpdate = 0;

// Se a consulta falhar, segue com a última cotação conhecida
async function getExchangeRate() {
    const now = Date.now();

    if ((now - lastRateUpdate) < RATE_CACHE_TTL) {
        return cachedExchangeRate;
    }

    try {
        const url = `${EXCHANGE_API}?token=${API_KEY}`;
        const response = await fetch(url);

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const data = await response.json();
        const rate = parseFloat(data.USDBRL.bid);

        if (!isNaN(rate) && rate > 0) {
            cachedExchangeRate = rate;
            lastRateUpdate = now;
            return rate;
        }
        throw new Error('Taxa inválida');
    } catch (error) {
        console.error('Erro na cotação:', error.message);
        return cachedExchangeRate;
    }
}

async function getFromDynamoDB(productId) {
    try {
        const command = new GetCommand({
            TableName: TABLE_NAME,
            Key: { id: String(productId) }
        });
        const result = await docClient.send(command);
        return result.Item;
    } catch (error) {
        console.error('Erro ao ler do DynamoDB:', error.message);
        return null;
    }
}

async function saveToDynamoDB(product, exchangeRate) {
    try {
        const priceUSD = parseFloat(product.price);
        const priceBRL = priceUSD * exchangeRate;

        const item = {
            id: String(product.id),
            title: product.title,
            description: product.description,
            category: product.category,
            image: product.image,
            rating: product.rating,
            price_usd: priceUSD,
            price_brl: priceBRL,
            price_brl_formatted: `R$ ${priceBRL.toFixed(2).replace('.', ',')}`,
            exchange_rate_used: exchangeRate,
            cachedAt: Math.floor(Date.now() / 1000),
            ttl: Math.floor(Date.now() / 1000) + PRODUCT_TTL
        };

        const command = new PutCommand({ TableName: TABLE_NAME, Item: item });
        await docClient.send(command);
        return true;
    } catch (error) {
        console.error('Erro ao salvar no DynamoDB:', error.message);
        return false;
    }
}

// Sem id, traz a lista completa
async function fetchFromFakeStore(productId = null) {
    const url = productId
        ? `${FAKESTORE_API}/products/${productId}`
        : `${FAKESTORE_API}/products`;

    const response = await fetch(url, {
        headers: { 'Accept': 'application/json', 'User-Agent': 'ZeStore-Lambda/1.0' }
    });

    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return await response.json();
}

function convertProduct(product, exchangeRate) {
    const priceUSD = parseFloat(product.price);
    const priceBRL = priceUSD * exchangeRate;

    return {
        ...product,
        id: String(product.id),
        price_usd: priceUSD,
        price_brl: priceBRL,
        price_brl_formatted: `R$ ${priceBRL.toFixed(2).replace('.', ',')}`,
        exchange_rate_used: exchangeRate
    };
}

export const handler = async (event) => {
    const headers = {
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type'
    };

    if (event.httpMethod === 'OPTIONS') {
        return { statusCode: 200, headers, body: '' };
    }

    try {
        const exchangeRate = await getExchangeRate();
        const productId = event.pathParameters?.id || event.queryStringParameters?.id || null;

        let data;
        let fromCache = false;

        if (productId) {
            const cached = await getFromDynamoDB(productId);

            if (cached) {
                data = cached;
                fromCache = true;
            } else {
                const product = await fetchFromFakeStore(productId);
                data = convertProduct(product, exchangeRate);
                await saveToDynamoDB(product, exchangeRate);
            }
        } else {
            // A lista completa não vai para o cache, só os produtos abertos um a um
            const products = await fetchFromFakeStore();
            data = products.map(p => convertProduct(p, exchangeRate));
        }

        return {
            statusCode: 200,
            headers,
            body: JSON.stringify({
                success: true,
                fromCache,
                exchange_rate: exchangeRate,
                exchange_rate_updated: new Date(lastRateUpdate).toISOString(),
                count: Array.isArray(data) ? data.length : 1,
                data
            })
        };

    } catch (error) {
        console.error('Erro na requisição:', error);
        return {
            statusCode: 500,
            headers,
            body: JSON.stringify({ success: false, error: error.message })
        };
    }
};
