const dotenv = require('dotenv');
dotenv.config();

const modelRegistry = require('./src/config/modelRegistry');
const aiGateway = require('./src/services/aiGateway');

async function testAllModels() {
  console.log('🧪 Testing all models in registry...\n');
  const results = [];

  const models = Object.values(modelRegistry);

  for (const model of models) {
    console.log(`-----------------------------------------------`);
    console.log(`🤖 Model: ${model.name} (${model.id})`);
    console.log(`   Provider: ${model.provider}`);
    console.log(`   Enabled: ${model.enabled}`);

    if (!model.enabled) {
      console.log(`   ⚠️ Skipped: Model is disabled.`);
      results.push({
        id: model.id,
        name: model.name,
        provider: model.provider,
        enabled: false,
        status: 'SKIPPED',
        details: 'Disabled in registry'
      });
      continue;
    }

    try {
      console.log(`   Sending test prompt...`);
      const startTime = Date.now();
      
      // Let's pass a small user prompt
      const response = await aiGateway.generateResponse(
        [{ role: 'user', content: 'Say hello in 3 words' }],
        model.id,
        { temperature: 0.7, maxTokens: 50 }
      );
      
      const duration = Date.now() - startTime;
      const text = response.choices?.[0]?.message?.content || '';
      console.log(`   ✅ Success! (${duration}ms)`);
      console.log(`   Response: "${text.trim()}"`);
      
      results.push({
        id: model.id,
        name: model.name,
        provider: model.provider,
        enabled: true,
        status: 'SUCCESS',
        latency: `${duration}ms`,
        response: text.trim()
      });
    } catch (err) {
      console.log(`   ❌ Failed!`);
      console.log(`   Error: ${err.message}`);
      if (err.normalizedError) {
        console.log(`   Details:`, JSON.stringify(err.normalizedError));
      }
      
      results.push({
        id: model.id,
        name: model.name,
        provider: model.provider,
        enabled: true,
        status: 'FAILED',
        error: err.message,
        details: err.normalizedError || null
      });
    }
  }

  console.log(`\n================ SUMMARY ================`);
  console.table(results.map(r => ({
    Model: r.name,
    Provider: r.provider,
    Status: r.status,
    Latency: r.latency || '-',
    Info: r.status === 'FAILED' ? r.error : (r.status === 'SUCCESS' ? r.response : 'Skipped')
  })));
}

testAllModels().catch(err => {
  console.error('Fatal error during testing:', err);
});
