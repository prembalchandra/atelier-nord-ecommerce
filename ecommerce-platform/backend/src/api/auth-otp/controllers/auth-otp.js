'use strict';

module.exports = {
  async resetPassword(ctx) {
    const secret = process.env.OTP_INTERNAL_SECRET || process.env.REALTIME_WEBHOOK_SECRET || '';
    const incoming = ctx.request.header['x-otp-secret'] || '';
    if (!secret || incoming !== secret) {
      return ctx.unauthorized('Unauthorized password reset request');
    }

    const { email, newPassword } = ctx.request.body || {};
    if (!email || !newPassword || String(newPassword).length < 6) {
      return ctx.badRequest('Valid email and password (min 6 characters) are required.');
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await strapi
      .query('plugin::users-permissions.user')
      .findOne({ where: { email: normalizedEmail } });

    if (!user) {
      return ctx.notFound('No account found for that email address.');
    }

    await strapi.plugin('users-permissions').service('user').edit(user.id, {
      password: String(newPassword),
    });

    ctx.body = { ok: true, message: 'Password updated successfully.' };
  },
};
