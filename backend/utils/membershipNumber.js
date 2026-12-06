import pool from '../config/database.js';

/**
 * Generate a unique membership number in format TRB-YY-XXXXXX
 * Mirrors the CMS backend's membershipNumber.js so numbers stay consistent
 * across both apps sharing the same database.
 */
export async function generateMembershipNumber() {
  const yearSuffix = new Date().getFullYear().toString().slice(-2);

  const [rows] = await pool.query(
    `SELECT membership_number
     FROM users
     WHERE membership_number LIKE ?
     ORDER BY membership_number DESC
     LIMIT 1`,
    [`TRB-${yearSuffix}-%`]
  );

  let nextSequence = 1;
  if (rows.length > 0) {
    nextSequence = parseInt(rows[0].membership_number.split('-')[2], 10) + 1;
  }

  return `TRB-${yearSuffix}-${nextSequence.toString().padStart(6, '0')}`;
}

/**
 * Assign a membership number to a newly created user.
 * Non-fatal: logs and returns null on failure so registration never breaks.
 */
export async function assignMembershipNumber(userId) {
  try {
    const membershipNumber = await generateMembershipNumber();
    await pool.query(
      'UPDATE users SET membership_number = ? WHERE id = ?',
      [membershipNumber, userId]
    );
    return membershipNumber;
  } catch (error) {
    console.error('Error assigning membership number:', error);
    return null;
  }
}
