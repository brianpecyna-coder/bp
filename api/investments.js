const plaid = require('./_plaid');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { access_tokens } = req.body;
  if (!access_tokens?.length) return res.status(400).json({ error: 'access_tokens required' });

  try {
    const results = await Promise.allSettled(
      access_tokens.map((token) =>
        plaid.investmentsHoldingsGet({ access_token: token })
      )
    );

    const holdings = results
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => r.value.data.holdings);
    const securities = results
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => r.value.data.securities);
    const accounts = results
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => r.value.data.accounts);

    res.json({ holdings, securities, accounts });
  } catch (err) {
    console.error(err.response?.data ?? err.message);
    res.status(500).json({ error: err.response?.data?.error_message ?? err.message });
  }
};
