'use strict';

module.exports = ({ env }) => ({
  upload: {
    config: {
      sizeLimit: env.int('UPLOAD_SIZE_LIMIT', 10 * 1024 * 1024),
      breakpoints: {
        xlarge: 1920,
        large: 1280,
        medium: 768,
        small: 480,
        thumbnail: 240,
      },
      sizeOptimization: true,
      responsiveDimensions: true,
      autoOrientation: true,
      providerOptions: {
        localServer: {
          maxage: 31536000000, // 1 year immutable cache for static WebP uploads
        },
      },
    },
  },
  'users-permissions': {
    config: {
      jwtSecret: env('JWT_SECRET'),
      jwt: {
        expiresIn: '7d',
      },
      register: {
        allowedFields: ['fullName', 'phone', 'savedAddresses', 'wishlistIds', 'notificationPrefs'],
      },
    },
  },
});
