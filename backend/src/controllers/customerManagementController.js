const Customer = require("../models/Customer");
const WebsiteEnquiry = require("../models/WebsiteEnquiry");
const Lead = require("../models/Lead");

// Get records according to role and category.
const getAllCustomers = async (req, res) => {
  try {
    const { type } = req.query;

    if (req.user.role === "call_center") {
      const leads = await Lead.find().sort({ createdAt: -1 }).lean();

      return res.status(200).json({
        success: true,
        type: "leads",
        count: leads.length,
        data: leads,
      });
    }

    let records;
    let recordType;

    if (type === "website") {
      records = await WebsiteEnquiry.find().sort({ createdAt: -1 }).lean();
      recordType = "website";
    } else if (type === "leads") {
      records = await Lead.find().sort({ createdAt: -1 }).lean();
      recordType = "leads";
    } else {
      records = await Customer.find({
        isOfficialCustomer: true,
      }).sort({ createdAt: -1 }).lean();

      recordType = "customers";
    }

    return res.status(200).json({
      success: true,
      type: recordType,
      count: records.length,
      data: records,
    });
  } catch (error) {
    console.error("Get management records error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve records.",
    });
  }
};

// Get one record by ID.
const getCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    let record;

    if (req.user.role === "call_center") {
      record = await Lead.findById(id).lean();
    } else {
      record =
        (await Customer.findOne({
          _id: id,
          isOfficialCustomer: true,
        }).lean()) ||
        (await WebsiteEnquiry.findById(id).lean()) ||
        (await Lead.findById(id).lean());
    }

    if (!record) {
      return res.status(404).json({
        success: false,
        message: "Record not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid record ID.",
    });
  }
};

// Get official customer profile.
const getOfficialCustomerProfile = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      isOfficialCustomer: true,
    }).lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid customer ID.",
    });
  }
};

// Update basic customer information.
const updateCustomerProfile = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "phone",
      "email",
      "propertyType",
      "monthlyBill",
      "location",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (updates.monthlyBill !== undefined) {
      updates.monthlyBill =
        updates.monthlyBill === "" || updates.monthlyBill === null
          ? null
          : Number(updates.monthlyBill);

      if (
        updates.monthlyBill !== null &&
        (!Number.isFinite(updates.monthlyBill) ||
          updates.monthlyBill < 0)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid monthly electricity bill.",
        });
      }
    }

    if (
      updates.name !== undefined &&
      !String(updates.name).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Customer name cannot be empty.",
      });
    }

    if (
      updates.phone !== undefined &&
      !String(updates.phone).trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number cannot be empty.",
      });
    }

    if (updates.email !== undefined) {
      updates.email = String(updates.email).trim().toLowerCase();
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: req.params.id,
        isOfficialCustomer: true,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Customer profile updated successfully.",
      data: customer,
    });
  } catch (error) {
    console.error("Update customer profile error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer profile.",
    });
  }
};

// Update solar installation details.
const updateInstallation = async (req, res) => {
  try {
    const allowedFields = [
      "status",
      "systemCapacity",
      "panelBrand",
      "inverterBrand",
      "installationDate",
      "completionDate",
      "netMeteringStatus",
      "subsidyStatus",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[`installation.${field}`] = req.body[field];
      }
    }

    if (updates["installation.systemCapacity"] !== undefined) {
      const capacity = Number(updates["installation.systemCapacity"]);

      if (!Number.isFinite(capacity) || capacity < 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid solar system capacity.",
        });
      }

      updates["installation.systemCapacity"] = capacity;
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: req.params.id,
        isOfficialCustomer: true,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Installation details updated successfully.",
      data: customer.installation,
    });
  } catch (error) {
    console.error("Installation update error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update installation details.",
    });
  }
};

// Update customer payment information.
const updatePayment = async (req, res) => {
  try {
    const allowedFields = [
      "totalAmount",
      "amountPaid",
      "paymentMethod",
      "paymentStatus",
      "lastPaymentDate",
      "notes",
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[`payment.${field}`] = req.body[field];
      }
    }

    for (const field of ["totalAmount", "amountPaid"]) {
      const key = `payment.${field}`;

      if (updates[key] !== undefined) {
        const amount = Number(updates[key]);

        if (!Number.isFinite(amount) || amount < 0) {
          return res.status(400).json({
            success: false,
            message: `Invalid ${field}.`,
          });
        }

        updates[key] = amount;
      }
    }

    const customer = await Customer.findOneAndUpdate(
      {
        _id: req.params.id,
        isOfficialCustomer: true,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Payment information updated successfully.",
      data: customer.payment,
    });
  } catch (error) {
    console.error("Payment update error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update payment information.",
    });
  }
};

// Add a service request.
const addServiceRequest = async (req, res) => {
  try {
    const { title, description, notes } = req.body;

    if (!title || !String(title).trim()) {
      return res.status(400).json({
        success: false,
        message: "Service request title is required.",
      });
    }

    const customer = await Customer.findOne({
      _id: req.params.id,
      isOfficialCustomer: true,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    customer.serviceRequests.push({
      title,
      description,
      notes,
      status: "Open",
    });

    await customer.save();

    return res.status(201).json({
      success: true,
      message: "Service request added successfully.",
      data: customer.serviceRequests,
    });
  } catch (error) {
    console.error("Add service request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to add service request.",
    });
  }
};

// Update an existing service request.
const updateServiceRequest = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      isOfficialCustomer: true,
    });

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Official customer not found.",
      });
    }

    const request = customer.serviceRequests.id(req.params.requestId);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Service request not found.",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "status",
      "resolvedDate",
      "notes",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        request[field] = req.body[field];
      }
    }

    if (
      ["Resolved", "Closed"].includes(request.status) &&
      !request.resolvedDate
    ) {
      request.resolvedDate = new Date();
    }

    await customer.save();

    return res.status(200).json({
      success: true,
      message: "Service request updated successfully.",
      data: request,
    });
  } catch (error) {
    console.error("Update service request error:", error);

    return res.status(400).json({
      success: false,
      message: "Unable to update service request.",
    });
  }
};

// Create a customer manually (Management only).
const createCustomer = async (req, res) => {
  try {
    const {
      name,
      phone,
      email,
      propertyType,
      monthlyBill,
      location,
      source,
    } = req.body;

    if (!name || !phone) {
      return res.status(400).json({
        success: false,
        message: "Customer name and phone are required.",
      });
    }

    let billAmount = null;

    if (monthlyBill !== undefined && monthlyBill !== null && monthlyBill !== "") {
      billAmount = Number(monthlyBill);

      if (!Number.isFinite(billAmount) || billAmount < 0) {
        return res.status(400).json({
          success: false,
          message: "Please provide a valid monthly bill.",
        });
      }
    }

    const customer = await Customer.create({
      name,
      phone,
      email,
      propertyType,
      monthlyBill: billAmount,
      location,
      source: source ? String(source).trim().toLowerCase() : "direct",
      status: "Converted",
      isOfficialCustomer: true,
    });

    return res.status(201).json({
      success: true,
      message: "Customer registered successfully.",
      data: customer,
    });
  } catch (error) {
    console.error("Create customer error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register customer.",
    });
  }
};

// Register website enquiry as an official customer.
const registerWebsiteEnquiry = async (req, res) => {
  try {
    const enquiry = await WebsiteEnquiry.findById(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Website enquiry not found.",
      });
    }

    if (enquiry.status === "Converted") {
      return res.status(409).json({
        success: false,
        message: "This enquiry has already been converted.",
      });
    }

    const customer = await Customer.create({
      name: enquiry.name,
      phone: enquiry.phone,
      email: enquiry.email,
      propertyType: enquiry.propertyType,
      monthlyBill: enquiry.monthlyBill,
      location: enquiry.location,
      source: "website",
      status: "Converted",
      isOfficialCustomer: true,
    });

    try {
      enquiry.status = "Converted";
      await enquiry.save();
    } catch (error) {
      await Customer.findByIdAndDelete(customer._id);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Website enquiry registered successfully.",
      data: customer,
    });
  } catch (error) {
    console.error("Register website enquiry error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register website enquiry.",
    });
  }
};

// Register Excel lead as an official customer.
const registerExcelLead = async (req, res) => {
  try {
    const lead = await Lead.findById(req.params.id);

    if (!lead) {
      return res.status(404).json({
        success: false,
        message: "Excel lead not found.",
      });
    }

    if (lead.convertedCustomer) {
      return res.status(409).json({
        success: false,
        message: "This lead has already been registered.",
      });
    }

    if (!lead.name || !lead.phone) {
      return res.status(400).json({
        success: false,
        message: "Lead needs a name and phone number.",
      });
    }

    const customer = await Customer.create({
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      propertyType: lead.propertyType,
      monthlyBill: lead.monthlyBill,
      location: lead.location,
      source: "excel",
      originalData: lead.originalData,
      importBatchId: lead.importBatchId,
      importedAt: lead.importedAt,
      status: "Converted",
      isOfficialCustomer: true,
    });

    try {
      lead.status = "Converted";
      lead.convertedCustomer = customer._id;
      await lead.save();
    } catch (error) {
      await Customer.findByIdAndDelete(customer._id);
      throw error;
    }

    return res.status(201).json({
      success: true,
      message: "Excel lead registered successfully.",
      data: customer,
    });
  } catch (error) {
    console.error("Register Excel lead error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to register Excel lead.",
    });
  }
};

// Update website enquiry status.
const updateCustomerStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const allowedStatuses = [
      "New",
      "Contacted",
      "Interested",
      "Rejected",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status. Use the registration action to convert.",
      });
    }

    const enquiry = await WebsiteEnquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).lean();

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Website enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Website enquiry status updated successfully.",
      data: enquiry,
    });
  } catch (error) {
    console.error("Update enquiry status error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update enquiry status.",
    });
  }
};

// Delete website enquiry.
const deleteCustomer = async (req, res) => {
  try {
    const enquiry = await WebsiteEnquiry.findByIdAndDelete(req.params.id);

    if (!enquiry) {
      return res.status(404).json({
        success: false,
        message: "Website enquiry not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Website enquiry deleted successfully.",
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: "Invalid enquiry ID.",
    });
  }
};

module.exports = {
  getAllCustomers,
  getCustomerById,
  getOfficialCustomerProfile,
  updateCustomerProfile,
  updateInstallation,
  updatePayment,
  addServiceRequest,
  updateServiceRequest,
  createCustomer,
  registerWebsiteEnquiry,
  registerExcelLead,
  updateCustomerStatus,
  deleteCustomer,
};