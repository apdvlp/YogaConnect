import localtunnel from 'localtunnel';

(async () => {
  try {
    const tunnel = await localtunnel({ port: 3000 });
    console.log('==============================================');
    console.log('LIVE PUBLIC LINK:', tunnel.url);
    console.log('==============================================');
  } catch (err) {
    console.error('Tunnel error:', err);
  }
})();
