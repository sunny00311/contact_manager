const { request } = require("express");
const db = require("../config/dbconnect");

function converter(contacts) {
  let vcfData = "";

  contacts.forEach((contact) => {
    vcfData += `BEGIN:VCARD
VERSION:3.0
N:${contact.name}
FN:${contact.name}
TEL;TYPE=CELL:${contact.phone}
EMAIL;TYPE=INTERNET:${contact.email}
END:VCARD

`;
  });

  return vcfData;
}
const exporthandler = async (req, res) => {
  try {
    const userId = req.user.id;

    const [result] = await db.query("SELECT * FROM contacts where user_id=?", [
      userId,
    ]);

    const vcfData = converter(result);

    res.setHeader("Content-Type", "text/vcard");
    res.setHeader("Content-Disposition", 'attachment; filename="contacts.vcf"');

    res.send(vcfData);
  } catch (error) {}
};

module.exports = exporthandler;
