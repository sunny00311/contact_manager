const fs = require("fs/promises");

const vcfParser = async (req, res) => {
  try {
    const vcf = await fs.readFile("Contacts.vcf", "utf8");

    const contacts = [];

    const cards = vcf.split("END:VCARD");

    for (const card of cards) {
      if (!card.trim()) continue;

      const nameMatch = card.match(/FN:(.+)/);
      const phoneMatch = card.match(/TEL.*:(.+)/);
      const emailMatch = card.match(/EMAIL.*:(.+)/);

      contacts.push({
        name: nameMatch ? nameMatch[1].trim() : "",
        phone: phoneMatch ? phoneMatch[1].trim() : "",
        email: emailMatch ? emailMatch[1].trim() : "",
      });
    }

    return res.status(200).json({
      success: true,
      count: contacts.length,
      contacts,
    });
  } catch (error) {
    console.error(error);

    return res.status(500).json({
      success: false,
      message: "Failed to parse VCF file",
    });
  }
};

module.exports = { vcfParser };