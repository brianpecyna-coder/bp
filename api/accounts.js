const plaid = require('./_plaid');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { access_tokens } = req.body;
  if (!access_tokens?.length) return res.status(400).json({ error: 'access_tokens required' });

  try {
    const results = await Promise.all(
      access_tokens.map((token) => plaid.accountsBalanceGet({ access_token: token }))
    );
    const accounts = results.flatMap((r) => r.data.accounts);
    res.json({ accounts });
  } catch (err) {
    console.error(err.response?.data ?? err.message);
    res.status(500).json({ error: err.response?.data?.error_message ?? err.message });
  }
};
