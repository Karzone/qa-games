import ResourceLink from "../models/ResourceLink.js";

export async function listLinks(req, res){
  const items = await ResourceLink.find().sort({ env:1, name:1 }).lean();
  res.json({ items });
}
export async function createLink(req, res){
  const { name, env="dev", url, tags=[] } = req.body || {};
  if (!name || !url) return res.status(400).json({ error: "name and url required" });
  const item = await ResourceLink.create({ name, env, url, tags, createdBy: req.user?.id });
  res.json({ item });
}
export async function updateLink(req, res){
  const { id } = req.params;
  const { name, env, url, tags } = req.body || {};
  const item = await ResourceLink.findByIdAndUpdate(id, { name, env, url, tags }, { new: true });
  if (!item) return res.status(404).json({ error: "not found" });
  res.json({ item });
}
export async function deleteLink(req, res){
  const { id } = req.params;
  await ResourceLink.findByIdAndDelete(id);
  res.json({ ok: true });
}
