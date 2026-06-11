// ze-store-api Lambda Function - CORRIGIDO
// Node.js 24.x (ES Modules)

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { DynamoDBDocumentClient, GetCommand, PutCommand } from "@aws-sdk/lib-dynamodb";

const FAKESTORE_API = process.env.FAKESTORE_API || 'https://fakestoreapi.com';
const TABLE_NAME = process.env.TABLE_NAME || 'Produtos';
const EXCHANGE_API = 'https://economia.awesomeapi.com.br/json/last/USD-BRL';
const API_KEY = 'CHAVE_REMOVIDA';

// Cache da taxa de câmbio
let cachedExchangeRate = 5.5;
let lastRateUpdate = 0;
const RATE_CACHE_TTL = 300000; // 5 minutos

// Buscar taxa de câmbio atual
async function getExchangeRate() {
  const now = Date.now();
  
  if ((now - lastRateUpdate) < RATE_CACHE_TTL) {
    console.log(`💰 Taxa em cache: R$ ${cachedExchangeRate}`);
    return cachedExchangeRate;
  }
  
  try {
    console.log('🔄 Buscando taxa de câmbio...');
    const url = `${EXCHANGE_API}?token=${API_KEY}`;
    const response = await fetch(url);
    
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    
    const data = await response.json();
    const rate = parseFloat(data.USDBRL.bid);
    
    if (!isNaN(rate) && rate > 0) {
      cachedExchangeRate = rate;
      lastRateUpdate = now;
      console.log(`✅ Taxa atualizada: R$ ${rate}`);
      return rate;
    }
    throw new Error('Taxa inválida');
  } catch (error) {
    console.error(`❌ Erro: ${error.message}, usando taxa padrão`);
    return cachedExchangeRate;
  }
}

// Buscar produto do DynamoDB
async function getFromDynamoDB(productId) {
  try {
    const command = new GetCommand({
      TableName: TABLE_NAME,
      Key: { id: String(productId) }
    });
    const result = await docClient.send(command);
    return result.Item;
  } catch (error) {
    console.error('Erro no DynamoDB:', error.message);
    return null;
  }
}

// 🔥 CORRIGIDO: Salvar produto NO FORMATO CORRETO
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
      // 🔥 CAMPOS CORRETOS para cache
      price_usd: priceUSD,
      price_brl: priceBRL,
      price_brl_formatted: `R$ ${priceBRL.toFixed(2).replace('.', ',')}`,
      exchange_rate_used: exchangeRate,
      cachedAt: Math.floor(Date.now() / 1000),
      ttl: Math.floor(Date.now() / 1000) + 86400 // 24h
    };
    
    const command = new PutCommand({ TableName: TABLE_NAME, Item: item });
    await docClient.send(command);
    console.log(`✅ Produto ${product.id} salvo no cache (R$ ${priceBRL.toFixed(2)})`);
    return true;
  } catch (error) {
    console.error('❌ Erro ao salvar:', error.message);
    return false;
  }
}

// Buscar da FakeStore
async function fetchFromFakeStore(productId = null) {
  const url = productId 
    ? `${FAKESTORE_API}/products/${productId}`
    : `${FAKESTORE_API}/products`;
  
  console.log(`📦 Buscando ${productId ? 'produto ' + productId : 'todos os produtos'} da FakeStore...`);
  
  const response = await fetch(url, {
    headers: { 'Accept': 'application/json', 'User-Agent': 'ZeStore-Lambda/1.0' }
  });
  
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return await response.json();
}

// Converter produto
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

// Handler principal
export const handler = async (event) => {
  console.log('📨 Evento:', JSON.stringify(event));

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
      // Buscar produto específico
      console.log(`🔍 Buscando produto ${productId}...`);
      const cached = await getFromDynamoDB(productId);
      
      if (cached) {
        console.log(`✅ Produto ${productId} veio do CACHE`);
        data = cached;
        fromCache = true;
      } else {
        console.log(`❌ Produto ${productId} NÃO está no cache, buscando da FakeStore...`);
        const product = await fetchFromFakeStore(productId);
        data = convertProduct(product, exchangeRate);
        await saveToDynamoDB(product, exchangeRate);
        fromCache = false;
      }
    } else {
      // 🔥 CORRIGIDO: Lista completa - NÃO salva automaticamente
      console.log('📋 Buscando lista completa...');
      const products = await fetchFromFakeStore();
      data = products.map(p => convertProduct(p, exchangeRate));
      fromCache = false;
      
      // 🔥 NÃO salva em lote! Apenas retorna os dados
      console.log(`✅ Retornando ${data.length} produtos (sem salvar em cache)`);
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify({
        success: true,
        fromCache: fromCache,
        exchange_rate: exchangeRate,
        exchange_rate_updated: new Date(lastRateUpdate).toISOString(),
        count: Array.isArray(data) ? data.length : 1,
        data: data
      })
    };

  } catch (error) {
    console.error('❌ Erro:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ success: false, error: error.message })
    };
  }
};

// Inicializar cliente DynamoDB (fora do handler)
const client = new DynamoDBClient({});
const docClient = DynamoDBDocumentClient.from(client);
