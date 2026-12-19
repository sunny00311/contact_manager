const express = require("express");
const db = require("../config/dbconnect");
const asyncHandler = require("express-async-handler");

const { parseVcards } = require("../midlleware/importhandler");
const uploadhandler = async (req, res) => {
  try {
    console.log(req.body.user_id);
    const user_id = req.body.user_id;

    if (!req.file || !req.file.buffer) {
      return res.status(400).json({ error: "No VCF file received" });
    }

    const contacts = [];
    const vcfContent = req.file.buffer.toString("utf8");

    const cards = vcfContent.split("END:VCARD");

    for (const card of cards) {
      if (!card.trim()) continue;

      const nameMatch = card.match(/FN:(.+)/);
      const emailMatch = card.match(/EMAIL[^:]*:(.+)/i);
      const phoneMatch = card.match(/TEL.*:(.+)/);

      const name = nameMatch?.[1]?.trim();
      const email = emailMatch?.[1]?.trim();
      const phone = phoneMatch?.[1]?.trim();
      if (!name && !phone && !email) continue;

      contacts.push([
        name || "Unknown",
        email || "Not Available",
        phone || "Not Available",
        user_id,
      ]);
    }

    const values = contacts.map((contact) => [
      contact[0],
      contact[1],
      contact[2],
      contact[3],
    ]);
    
      await db.query(
        `INSERT INTO contacts (name, email ,phone, user_id)
     VALUES ?`,
        [values],
      );
    return res.redirect(
      `/dashboard?type=success&popMessage=${contacts.length}%20contacts%20imported%20successfully`,
    );
  } catch (err) {
    console.error(err);
    return res.redirect(
      "/dashboard?type=error&popMessage=Failed%20to%20import%20contacts",
    );
  }
};
module.exports = uploadhandler;
