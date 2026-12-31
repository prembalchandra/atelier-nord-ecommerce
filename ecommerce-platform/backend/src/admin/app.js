import logo from './extensions/logo.png';

/**
 * Custom Strapi 5 Admin Panel branding using Atelier Nord's 3-color palette:
 *  - Midnight Navy:  #0A2240
 *  - Metallic Gold:  #C59B38
 *  - Crisp Ivory/White: #FFFFFF / #F8F7F3
 */
export default {
  config: {
    auth: {
      logo,
    },
    menu: {
      logo,
    },
    head: {
      favicon: logo,
      title: 'Atelier Nord CMS',
    },
    locales: ['en'],
    theme: {
      light: {
        colors: {
          primary100: '#FAF3E0',
          primary200: '#F1DFAA',
          primary500: '#C59B38',
          primary600: '#0A2240',
          primary700: '#06162B',
          buttonPrimary500: '#C59B38',
          buttonPrimary600: '#0A2240',
          neutral0: '#FFFFFF',
          neutral100: '#F8F7F3',
          neutral150: '#EFECE3',
          neutral200: '#E5DFCE',
          neutral500: '#5C6675',
          neutral600: '#3D4B5E',
          neutral700: '#1D2F47',
          neutral800: '#0A2240',
          neutral900: '#06162B',
          secondary100: '#FAF3E0',
          secondary200: '#EEDB9F',
          secondary500: '#C59B38',
          secondary600: '#A67F24',
          secondary700: '#85641A',
          alternative100: '#EBF0F7',
          alternative500: '#0A2240',
          alternative600: '#06162B',
        },
      },
      dark: {
        colors: {
          primary100: '#102B4D',
          primary200: '#193C6A',
          primary500: '#D4AF4A',
          primary600: '#C59B38',
          primary700: '#DFBA58',
          buttonPrimary500: '#C59B38',
          buttonPrimary600: '#DFBA58',
          neutral0: '#08182C',
          neutral100: '#0A2240',
          neutral150: '#102C52',
          neutral200: '#1B3A63',
          neutral500: '#9BA8BA',
          neutral600: '#C3CCD8',
          neutral700: '#E2E6EC',
          neutral800: '#F8F7F3',
          neutral900: '#FFFFFF',
          secondary100: '#1C2E45',
          secondary500: '#D4AF4A',
          secondary600: '#DFBA58',
        },
      },
    },
    translations: {
      en: {
        'app.components.LeftMenu.navbrand.title': 'Atelier Nord',
        'app.components.LeftMenu.navbrand.workplace': 'Luxury Store CMS',
        'Auth.form.welcome.title': 'Welcome to Atelier Nord',
        'Auth.form.welcome.subtitle': 'Manage products, categories, blog journal & media folders',
      },
    },
    tutorials: false,
    notifications: { releases: false },
  },
  bootstrap() {},
};
