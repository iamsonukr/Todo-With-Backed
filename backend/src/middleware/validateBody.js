const validateBody = (fields, required = []) => (req, res, next) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ message: "A JSON object is required" });
  }
  for (const [field, type] of Object.entries(fields)) {
    const value = body[field];
    if (value === undefined && !required.includes(field)) continue;
    if (typeof value !== type || (type === "string" && !value.trim())) {
      return res.status(400).json({ message: `Invalid ${field}` });
    }
  }
  if (typeof body.password === "string" && Buffer.byteLength(body.password, "utf8") > 72) {
    return res.status(400).json({ message: "Password must be 72 UTF-8 bytes or fewer" });
  }
  next();
};

module.exports = validateBody;
