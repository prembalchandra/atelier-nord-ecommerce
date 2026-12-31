'use strict';

module.exports = {
  routes: [
    {
      method: 'POST',
      path: '/auth-otp/reset',
      handler: 'auth-otp.resetPassword',
      config: {
        auth: false,
        policies: [],
        middlewares: [],
      },
    },
  ],
};
