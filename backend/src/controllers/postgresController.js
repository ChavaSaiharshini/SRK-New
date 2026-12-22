const { postgresPool } = require("../config/postgres");

// Get customer installation and payment report using SQL JOINs
const getCustomerReport = async (req, res, next) => {
  try {
    const query = `
      SELECT
        c.customer_id,
        c.customer_name,
        c.phone,
        c.location,
        i.system_capacity_kw,
        i.installation_date,
        i.installation_status,
        p.amount,
        p.payment_date,
        p.payment_method,
        p.payment_status
      FROM solar_customers c
      INNER JOIN solar_installations i
        ON c.customer_id = i.customer_id
      INNER JOIN solar_payments p
        ON c.customer_id = p.customer_id
      ORDER BY c.customer_id;
    `;

    const result = await postgresPool.query(query);

    return res.status(200).json({
      success: true,
      count: result.rowCount,
      data: result.rows,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getCustomerReport,
};