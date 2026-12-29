const MODERATION_URL = process.env.MODERATION_URL || 'http://127.0.0.1:5001';
const TEXT_FIELDS = ['titre', 'description', 'categorie'];

module.exports = async function moderate(req, res, next) {
  const texts = {};
  for (const field of TEXT_FIELDS) {
    const value = req.body?.[field];
    if (value === undefined || value === null) continue;
    if (typeof value !== 'string') {
      return res.status(400).json({ message: `Le champ ${field} doit être un texte.` });
    }
    texts[field] = value;
  }
  if (Object.keys(texts).length === 0) return next();

  try {
    const response = await fetch(`${MODERATION_URL}/api/moderation/check`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ texts }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const result = await response.json();
    if (!result.clean) {
      const names = Object.keys(result.fields).join(', ');
      return res.status(422).json({
        message: `Contenu refusé : langage inapproprié (${names}).`,
        fields: result.fields,
      });
    }
    next();
  } catch (err) {
    console.error('Moderation service error:', err.message);
    res.status(503).json({ message: 'Modération indisponible, réessayez plus tard.' });
  }
};