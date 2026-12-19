const db = require("../config/dbconnect");
const asyncHandler = require("express-async-handler");
const multer = require("multer");
const express = require("express");

const getContacts = asyncHandler(async (req, res) => {
  const [rows] = await db.query("SELECT * FROM contacts");
  res.render("home");
  res.status(200).json(rows);
});

// @route POST /api/contacts
const createContact = asyncHandler(async (req, res) => {
  const { name, email, phone, mode } = req.body;
  const isWeb = mode === "web";
  // Check if any field is missing
  if (!name || !email || !phone) {
    res.status(400);
    throw new Error("All fields (name, email, phone) are required");
  }
  // const user_id = 12;

  const user_id = req.user.id;
  // Insert data into MySQL
  const [result] = await db.query(
    "INSERT INTO contacts (name, email, phone,user_id) VALUES (?, ?, ?,?)",
    [name, email, phone, user_id],
  );

  // Return created contact with its insertId
  if (isWeb) {
    return res.redirect("/dashboard");
  } else {
    return res.status(200).json({
      id: result.insertId,
      name,
      email,
      phone,
      message: "Contact created successfully",
    });
  }
});

const getContact = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const [rows] = await db.query("SELECT * FROM contacts WHERE id = ?", [id]);

  if (rows.length === 0) {
    res.status(404);
    throw new Error("Contact not found");
  }

  res.status(200).json(rows[0]);
});

// @desc Update contact
// @route PUT /api/contacts/:id
const updateContact = asyncHandler(async (req, res) => {
  const { id } = req.params;
  // console.log("req.params :>> ", req.params);
  const { name, email, phone, mode } = req.body;
  const isWeb = mode === "web";
  // const id = req.user.id;
  // Check if contact exists
  const [existing] = await db.query("SELECT * FROM contacts WHERE id = ?", [
    id,
  ]);
  if (existing.length === 0) {
    res.status(404);
    throw new Error("Contact not found");
  }

  // Update contact
  const [result] = await db.query(
    "UPDATE contacts SET name = ?, email = ?, phone = ? WHERE id = ?",
    [name, email, phone, id],
  );
  if (isWeb) {
    return res.json({ success: true, redirectTo: "/dashboard" });
  } else {
    return res.status(200).json({ message: "Contact updated successfully" });
  }
});

const deleteContact = asyncHandler(async (req, res) => {
  console.log("st1");

  const { id } = req.params;
  console.log("req.params :>> ", req.params);
  // Check if contact exists
  const [existing] = await db.query("SELECT * FROM contacts WHERE id = ?", [
    id,
  ]);

  if (existing.length === 0) {
    res.status(404);
    throw new Error("Contact not found");
  }

  const [result] = await db.query("DELETE FROM contacts WHERE id = ?", [id]);

  if (result.affectedRows === 0) {
    return res.status(404).json({
      message: "server error",
      success: false,
    });
  }

  return res.status(200).json({
    
    message: "Contact deleted successfully",
    success: true,
  });
});

const importContacts = asyncHandler(async (req, res) => {
  try {
  } catch (err) {
    console.error("Error importing contacts:", err);
  }
});
module.exports = {
  getContacts,
  createContact,
  getContact,
  updateContact,
  deleteContact,
  importContacts,
};
