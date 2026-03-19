import express from "express";
const PORT = 3300;
const app = express();
app.use(express.json());
app.get("/nagy/:terulet", (req, res) => {
  const terulet = +req.params.terulet;
  const result = { cim: "cím", terulet, ar: 8.49 }; //db lekérdezés hiányzik
  res.status(200).json(result);
});
app.get("/aktivhirdetes", (req, res) => {
  const result = [{ cim: "cím", datum: "hirdetés dátuma" }]; //db lekérdezés hiányzik
  res.status(200).json(result);
});
app.get("/szobaszam/:darab", (req, res) => {
  const darab = +req.params.darab;
  const result = [{ cim: "cím" }]; //db lekérdezés hiányzik
  res.status(200).json(result);
});
app.put("/aratmodosit", (req, res) => {
  const { id, ar } = req.body;
  if (!ar) {
    return res.status(400).json({ message: "Nem megfelelő ár" });
  }
  if (ar < 1) {
    return res.status(400).json({ message: "Túl alacsony ár" });
  }
  const ingatlan = db.prepare(`SELECT * FROM ingatlan WHERE id = ?`).get(id);
  if (!ingatlan) {
    return res.status(404).json({ message: "Nincs ilyen ingatlan" });
  }
  db.prepare("UPDATE ingatlan SET at = ? WHERE id = ?").run(ar, id);
  res.status(200).json({ message: "Update sikeres" });
});
app.post("/ujhelyiseg", (req, res) => {
    const {ingatlanid, hossz, szel, funkcio}= req.body;
    if (!ingatlanid || !hossz || !szel || !funkcio){
        return res.status(400).json({message: "Hiányzó adat"})
    }
    const ingatlan = db.prepare(`SELECT * FROM ingatlan WHERE id = ?`).get(ingatlanid);
    if (!ingatlan) {
        return res.status(404).json({ message: "Nincs ilyen ingatlan" });
    }
    if(hossz < 1 || hossz > 20 || szel < 1 || szel > 20){
        return res.status(400).json({message: "Érvénytelen méret."});
    }
    const ingatlanok = db.prepare('SELECT * FROM helyiseg WHERE ingatlanid = ').all(ingatlanid);
    let ingatlanterulet = 0;
    ingatlanok.forEach(x => {ingatlanterulet += x.hossz * x.szel})
    if(hossz * szel > ingatlanterulet){
        return res.status(400).json({"A helyiség túl nagy az ingatlanhoz képest."})
    }
    const savedIngatlan = db.prepare('INSERT INTO ingatlan (hossz, szel, funkcio) VALUES (?, ?, ?) WHERE ingatlanid = ').run(hossz, szel, funkcio, ingatlanid);
    res.status(200).json({message: "Helyiség sikeresen rögzítve", id: savedIngatlan.lastInsertedRowId,})
});
app.listen(PORT, () => {
  console.log(`Server runs on http://localhost:${PORT}`);
});
