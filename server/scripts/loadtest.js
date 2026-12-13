import autocannon from 'autocannon';

const TARGET_URL = process.env.LOADTEST_URL || 'http://127.0.0.1:5000';

function getFutureDate() {
  const future = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000);
  return future.toISOString().slice(0, 10);
}

async function runLoadTest() {
  console.log(`Starting 100-concurrent-user load test against ${TARGET_URL} for 30 seconds...`);

  const loginPayload = JSON.stringify({
    email: 'client1@vakilconnect.demo',
    password: 'Demo@1234',
  });
  const dateStr = getFutureDate();

  const result = await autocannon({
    url: TARGET_URL,
    connections: 100,
    duration: 30,
    timeout: 15,
    requests: [
      {
        method: 'POST',
        path: '/api/auth/login',
        headers: {
          'content-type': 'application/json',
        },
        body: loginPayload,
      },
      {
        method: 'GET',
        path: '/api/lawyers?page=1&limit=10',
      },
      {
        method: 'GET',
        path: `/api/lawyers/arjun-mehta/slots?date=${dateStr}`,
      },
    ],
  });

  console.log(autocannon.printResult(result));

  const completedRequests = result.requests.total || 0;
  const non2xx = result.non2xx || 0;
  const socketErrors = result.errors || 0;
  const timeouts = result.timeouts || 0;
  const totalAttempts = completedRequests + socketErrors + timeouts;
  const totalErrors = non2xx + socketErrors + timeouts;
  const errorRate =
    totalAttempts > 0 ? ((totalErrors / totalAttempts) * 100).toFixed(2) : '0.00';

  console.log('--- Load Test Metrics ---');
  console.log(`Completed Requests: ${completedRequests}`);
  console.log(`Requests/sec avg:   ${result.requests.average}`);
  console.log(`Latency avg (ms):   ${result.latency.average}`);
  console.log(`Latency p90 (ms):   ${result.latency.p90}`);
  console.log(`Latency p97.5 (ms): ${result.latency.p97_5}`);
  console.log(`Latency p99 (ms):   ${result.latency.p99}`);
  console.log(`2xx Responses:      ${result['2xx']}`);
  console.log(`Non-2xx Responses:  ${non2xx}`);
  console.log(`Errors / Timeouts:  ${socketErrors} / ${timeouts}`);
  console.log(`Error Rate:         ${errorRate}%`);
}

runLoadTest().catch((err) => {
  console.error('Load test failed:', err);
  process.exit(1);
});
