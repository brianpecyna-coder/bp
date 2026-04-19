const plaid = require('./_plaid');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { access_tokens, days = 30 } = req.body;
  if (!access_tokens?.length) return res.status(400).json({ error: 'access_tokens required' });

  const end = new Date().toISOString().slice(0, 10);
  const start = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);

  try {
    const results = await Promise.all(
      access_tokens.map((token) =>
        plaid.transactionsGet({
          access_token: token,
          start_date: start,
          end_date: end,
          options: { count: 100 },
        })
      )
    );
    const transactions = results.flatMap((r) => r.data.transactions);
    res.json({ transactions });
  } catch (err) {
    console.error(err.response?.data ?? err.message);
    res.status(500).json({ error: err.response?.data?.error_message ?? err.message });
  }
};
