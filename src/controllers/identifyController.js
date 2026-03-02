const Contact = require("../models/Contact");
const { Op } = require("sequelize");

exports.identify = async (req, res) => {
  try {
    const { email, phoneNumber } = req.body;

    if (!email && !phoneNumber) {
      return res.status(400).json({
        message: "At least email or phoneNumber is required",
      });
    }

    const matchingContacts = await Contact.findAll({
      where: {
        [Op.or]: [
          { email: email || null },
          { phoneNumber: phoneNumber || null },
        ],
      },
      order: [["createdAt", "ASC"]],
    });

    if (matchingContacts.length === 0) {
      const newContact = await Contact.create({
        email,
        phoneNumber,
        linkPrecedence: "primary",
      });

      return res.status(200).json({
        contact: {
          primaryContatctId: newContact.id,
          emails: email ? [email] : [],
          phoneNumbers: phoneNumber ? [phoneNumber] : [],
          secondaryContactIds: [],
        },
      });
    }

    // Find oldest primary
    let primaryContact = matchingContacts.find(
      (c) => c.linkPrecedence === "primary"
    );

    if (!primaryContact) {
      primaryContact = matchingContacts[0];
    }

    // Convert other primaries to secondary
    const primaryContacts = matchingContacts.filter(
      (c) => c.linkPrecedence === "primary"
    );

    for (let p of primaryContacts) {
      if (p.id !== primaryContact.id) {
        await p.update({
          linkPrecedence: "secondary",
          linkedId: primaryContact.id,
        });
      }
    }

    // Create secondary if new combination
    const existsExact = matchingContacts.some(
      (c) => c.email === email && c.phoneNumber === phoneNumber
    );

    if (!existsExact) {
      await Contact.create({
        email,
        phoneNumber,
        linkedId: primaryContact.id,
        linkPrecedence: "secondary",
      });
    }

    const allLinked = await Contact.findAll({
      where: {
        [Op.or]: [
          { id: primaryContact.id },
          { linkedId: primaryContact.id },
        ],
      },
    });

    const emails = [...new Set(allLinked.map(c => c.email).filter(Boolean))];
    const phoneNumbers = [...new Set(allLinked.map(c => c.phoneNumber).filter(Boolean))];
    const secondaryIds = allLinked
      .filter(c => c.linkPrecedence === "secondary")
      .map(c => c.id);

    return res.status(200).json({
      contact: {
        primaryContatctId: primaryContact.id,
        emails,
        phoneNumbers,
        secondaryContactIds: secondaryIds,
      },
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};