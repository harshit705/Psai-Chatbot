async function runLoadTest(concurrency = 100) {
  console.log(`🚀 Starting load test with ${concurrency} concurrent requests to /api/health...`);
  const startTime = Date.now();
  
  const requests = Array.from({ length: concurrency }).map(async (_, index) => {
    const reqStart = Date.now();
    try {
      const res = await fetch('http://localhost:5000/api/health');
      const latency = Date.now() - reqStart;
      return { success: res.ok, status: res.status, latency };
    } catch (err) {
      const latency = Date.now() - reqStart;
      return { success: false, status: 0, error: err.message, latency };
    }
  });

  const results = await Promise.all(requests);
  const totalDuration = Date.now() - startTime;

  const successful = results.filter(r => r.success).length;
  const failed = results.filter(r => !r.success).length;
  const latencies = results.map(r => r.latency).sort((a, b) => a - b);
  
  const averageLatency = latencies.reduce((sum, val) => sum + val, 0) / results.length;
  const minLatency = latencies[0] || 0;
  const maxLatency = latencies[latencies.length - 1] || 0;
  const medianLatency = latencies[Math.floor(latencies.length / 2)] || 0;

  console.log('\n📊 --- Load Test Results ---');
  console.log(`Total Requests: ${concurrency}`);
  console.log(`Successful:     ${successful}`);
  console.log(`Failed:         ${failed}`);
  console.log(`Total Duration: ${totalDuration}ms`);
  console.log(`Min Latency:    ${minLatency}ms`);
  console.log(`Max Latency:    ${maxLatency}ms`);
  console.log(`Avg Latency:    ${averageLatency.toFixed(2)}ms`);
  console.log(`Median Latency: ${medianLatency}ms`);
}

// Default to 100 concurrent requests, can be parameterized via CLI arguments
const concurrencyLimit = parseInt(process.argv[2] || '100', 10);
runLoadTest(concurrencyLimit);
