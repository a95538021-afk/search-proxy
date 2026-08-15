const http = require('http');
const https = require('https');

const EXA_API_KEY = "f5132bd2-a5ef-47ce-9111-14a98f7c7974";
const PORT = process.env.PORT || 3000;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const query = url.searchParams.get('q');

  if (!query) {
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'no query' }));
    return;
  }

  const body = JSON.stringify({ query: query, text: true });

  const options = {
    hostname: 'api.exa.ai',
    path: '/answer',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': EXA_API_KEY,
      'Content-Length': Buffer.byteLength(body)
    }
  };

  const exaReq = https.request(options, (exaRes) => {
    let data = '';
    exaRes.on('data', chunk => data += chunk);
    exaRes.on('end', () => {
      res.writeHead(exaRes.statusCode, { 'Content-Type': 'application/json' });
      res.end(data);
    });
  });

  exaReq.on('error', (err) => {
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'proxy error', details: err.message }));
  });

  exaReq.write(body);
  exaReq.end();
});

server.listen(PORT, () => {
  console.log('Search proxy running on port ' + PORT);
});
