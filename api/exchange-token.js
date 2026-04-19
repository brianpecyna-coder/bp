const plaid = require('./_plaid');

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const { public_token, institution } = req.body;
  if (!public_token) return res.status(400).json({ error: 'public_token required' });

  try {
    const response = await plaid.itemPublicTokenExchange({ public_token });
    const { access_token, item_id } = response.data;

    // Fetch institution details for display
    const itemResponse = await plaid.itemGet({ access_token });
    const institutionId = itemResponse.data.item.institution_id;
    let institutionName = institution?.name ?? 'Connected Bank';
    if (institutionId) {
      try {
        const instResponse = await plaid.institutionsGetById({
          institution_id: institutionId,
          country_codes: ['US'],
        });
        institutionName = instResponse.data.institution.name;
      } catch (_) {}
    }

    res.json({ access_token, item_id, institution_name: institutionName });
  } catch (err) {
    console.error(err.response?.data ?? err.message);
    res.status(500).json({ error: err.response?.data?.error_message ?? err.message });
  }
};
