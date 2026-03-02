const Contact = require("../models/Contact");
const { Op } = require("sequelize");

async function getRootPrimary(contact) {
  if (contact.linkPrecedence === "primary") return contact;

  let parent = await Contact.findOne({
    where: { id: contact.linkedId },
  });

  while (parent && parent.linkPrecedence !== "primary") {
    parent = await Contact.findOne({
      where: { id: parent.linkedId },
    });
  }

  return parent;
}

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
          email ? { email } : null,
          phoneNumber ? { phoneNumber } : null,
        ].filter(Boolean),
      },
      order: [["createdAt", "ASC"]],
    });


    if (matchingContacts.length === 0) {
      const newContact = await Contact.create({
        email: email || null,
        phoneNumber: phoneNumber || null,
        linkPrecedence: "primary",
      });

      return res.status(200).json({
        contact: {
          primaryContactId: newContact.id,
          emails: email ? [email] : [],
          phoneNumbers: phoneNumber ? [phoneNumber] : [],
          secondaryContactIds: [],
        },
      });
    }


    let rootPrimaries = [];

    for (let contact of matchingContacts) {
      const root = await getRootPrimary(contact);
      if (root) rootPrimaries.push(root);
    }

  
    rootPrimaries = [
      ...new Map(rootPrimaries.map((item) => [item.id, item])).values(),
    ];

  
    rootPrimaries.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    const mainPrimary = rootPrimaries[0];

    
    if (rootPrimaries.length > 1) {
      for (let i = 1; i < rootPrimaries.length; i++) {
        await rootPrimaries[i].update({
          linkPrecedence: "secondary",
          linkedId: mainPrimary.id,
        });

      
        await Contact.update(
          { linkedId: mainPrimary.id },
          {
            where: { linkedId: rootPrimaries[i].id },
          }
        );
      }
    }

    
    const allRelatedContacts = await Contact.findAll({
      where: {
        [Op.or]: [
          { id: mainPrimary.id },
          { linkedId: mainPrimary.id },
        ],
      },
      order: [["createdAt", "ASC"]],
    });

  
    const exactMatch = allRelatedContacts.some(
      (c) =>
        c.email === (email || null) &&
        c.phoneNumber === (phoneNumber || null)
    );

    if (!exactMatch) {
      await Contact.create({
        email: email || null,
        phoneNumber: phoneNumber || null,
        linkedId: mainPrimary.id,
        linkPrecedence: "secondary",
      });
    }

    
    const updatedContacts = await Contact.findAll({
      where: {
        [Op.or]: [
          { id: mainPrimary.id },
          { linkedId: mainPrimary.id },
        ],
      },
      order: [["createdAt", "ASC"]],
    });

    const emails = [
      ...new Set(updatedContacts.map((c) => c.email).filter(Boolean)),
    ];

    const phoneNumbers = [
      ...new Set(updatedContacts.map((c) => c.phoneNumber).filter(Boolean)),
    ];

    const secondaryContactIds = updatedContacts
      .filter((c) => c.linkPrecedence === "secondary")
      .map((c) => c.id);

    return res.status(200).json({
      contact: {
        primaryContactId: mainPrimary.id,
        emails,
        phoneNumbers,
        secondaryContactIds,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Internal server error" });
  }
};