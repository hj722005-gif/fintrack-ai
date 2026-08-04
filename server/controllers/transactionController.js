import Transaction from '../models/Transaction.js';

export const createTransaction = async (req, res) => {
  try {
    const { type, title, amount, category, paymentMethod, description, transactionDate } = req.body;
    if (!type || !title || !category || amount <= 0) {
      return res.status(400).json({ success: false, message: 'Please provide valid type, title, category, and an amount greater than 0.' });
    }
    const transaction = await Transaction.create({
      userId: req.userId,
      type,
      title: title.trim(),
      amount: Number(amount),
      category,
      paymentMethod,
      description: description ? description.trim() : '',
      transactionDate: transactionDate || Date.now()
    });
    res.status(201).json({ success: true, message: 'Transaction created successfully', data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getTransactions = async (req, res) => {
  try {
    const { page = 1, limit = 10, category, type, search, sort = '-transactionDate' } = req.query;
    const query = { userId: req.userId };
    if (category) query.category = category;
    if (type) query.type = type;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    let sortObj = { transactionDate: -1 };
    if (sort === 'transactionDate' || sort === 'oldest') sortObj = { transactionDate: 1 };
    if (sort === '-amount' || sort === 'amount_desc') sortObj = { amount: -1 };
    if (sort === 'amount' || sort === 'amount_asc') sortObj = { amount: 1 };

    const skip = (Number(page) - 1) * Number(limit);
    const transactions = await Transaction.find(query).sort(sortObj).skip(skip).limit(Number(limit));
    const total = await Transaction.countDocuments(query);

    res.status(200).json({
      success: true,
      data: transactions,
      pagination: { page: Number(page), limit: Number(limit), total, totalPages: Math.ceil(total / Number(limit)) || 1 }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateTransaction = async (req, res) => {
  try {
    const { id } = req.params;
    const { type, title, amount, category, paymentMethod, description, transactionDate } = req.body;
    if (type && !['income', 'expense'].includes(type)) {
      return res.status(400).json({ success: false, message: 'Type must be strictly income or expense.' });
    }
    const updateFields = {};
    if (type) updateFields.type = type;
    if (title) updateFields.title = title.trim();
    if (amount) updateFields.amount = Number(amount);
    if (category) updateFields.category = category.trim();
    if (paymentMethod) updateFields.paymentMethod = paymentMethod.trim();
    if (description !== undefined) updateFields.description = description.trim();
    if (transactionDate) updateFields.transactionDate = transactionDate;

    const transaction = await Transaction.findOneAndUpdate(
      { _id: id, userId: req.userId },
      updateFields,
      { new: true, runValidators: true }
    );
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.status(200).json({ success: true, message: 'Transaction updated successfully', data: transaction });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteTransaction = async (req, res) => {
  try {
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!transaction) return res.status(404).json({ success: false, message: 'Transaction not found.' });
    res.status(200).json({ success: true, message: 'Transaction deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
