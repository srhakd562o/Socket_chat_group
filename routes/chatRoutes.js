const express = require('express');
const router = express.Router();
const Message = require('../models/message.model');
const User = require('../models/user.model');

// GET all chat messages with usernames
router.get('/messages', async (req, res) => {
  try {
    const messages = await Message.findAll({
      include: [{ model: User, attributes: ['username'] }],
      order: [['timestamp', 'ASC']]
    });
    res.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).send("Failed to load messages.");
  }
});

// POST a new chat message and return with username
router.post('/messages', async (req, res) => {
  try {
    const { userId, content } = req.body;

    if (!userId || !content) {
      return res.status(400).send("Missing userId or content.");
    }

    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).send("User not found.");
    }

    const message = await Message.create({ userId, content });

    const fullMessage = await Message.findOne({
      where: { id: message.id },
      include: [{ model: User, attributes: ['username'] }]
    });

    res.status(201).json(fullMessage);
  } catch (err) {
    console.error("Error saving message:", err);
    res.status(500).send("Failed to save message.");
  }
});

module.exports = router;
