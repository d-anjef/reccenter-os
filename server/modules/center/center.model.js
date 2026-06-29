import mongoose from 'mongoose'

const centerSchema = new mongoose.Schema(
  {
    name       : { type: String, required: true, trim: true },
    slug       : { type: String, required: true, unique: true, lowercase: true, trim: true },
    ownerUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    email      : { type: String, trim: true, lowercase: true },
    phone      : { type: String, trim: true },
    address    : { type: String, trim: true },
    city       : { type: String, trim: true },
    country    : { type: String, default: 'Nepal' },

    enabledFacilities: { type: [String], default: [] },

    operatingHours: {
      default: {
        open : { type: String, default: '06:00' },
        close: { type: String, default: '22:00' },
      },
      weeklySchedule: {
        MON: { open: String, close: String },
        TUE: { open: String, close: String },
        WED: { open: String, close: String },
        THU: { open: String, close: String },
        FRI: { open: String, close: String },
        SAT: { open: String, close: String },
        SUN: { open: String, close: String },
      },
      overrides: [
        {
          date  : String,
          closed: Boolean,
          open  : String,
          close : String,
          reason: String,
        },
      ],
    },

    branding: {
      logo        : { type: String, default: null },
      favicon     : { type: String, default: null },
      primaryColor: { type: String, default: '#0f766e' },
      accentColor : { type: String, default: '#f59e0b' },
      fontFamily  : { type: String, default: null },
      heroImage   : { type: String, default: null },
      tagline     : { type: String, default: 'Your community fitness destination.' },
      ga4Id       : String,
      metaPixelId : String,
    },

    customDomain        : { type: String, default: null },
    customDomainVerified: { type: Boolean, default: false },

    refundPolicy: {
      fullRefundHoursBefore   : { type: Number, default: 24   },
      partialRefundHoursBefore: { type: Number, default: 2    },
      partialRefundPercent    : { type: Number, default: 50   },
      noRefundAfterStart      : { type: Boolean, default: true },
    },

    // ─── Payment Configuration ────────────────────────────────
    paymentConfig: {
      cashEnabled        : { type: Boolean, default: true  },
      bankTransferEnabled: { type: Boolean, default: false },

      bankAccounts: {
        type: [
          {
            bankName     : { type: String, required: true },
            accountName  : { type: String, required: true },
            accountNumber: { type: String, required: true },
            branch       : { type: String, default: ''   },
            ifscCode     : { type: String, default: ''   },
            isActive     : { type: Boolean, default: true },
          },
        ],
        default: [],
      },

      esewa: {
        enabled : { type: Boolean, default: false },
        number  : { type: String,  default: null  },
        qrImage : { type: String,  default: null  },
        name    : { type: String,  default: null  },
      },

      khalti: {
        enabled : { type: Boolean, default: false },
        number  : { type: String,  default: null  },
        qrImage : { type: String,  default: null  },
        name    : { type: String,  default: null  },
      },
    },

    landingPage: {
      hero: {
        headline      : { type: String, default: 'Train. Play. Belong.'  },
        headlineAccent: { type: String, default: 'Belong.'               },
        subtext       : { type: String, default: 'Your journey to peak performance starts here.' },
        primaryCta: {
          label: { type: String, default: 'Become a Member' },
          link : { type: String, default: '/register'       },
        },
        secondaryCta: {
          label: { type: String, default: 'Explore Facilities' },
          link : { type: String, default: '#facilities'        },
        },
        backgroundImage: { type: String, default: null  },
        showStats      : { type: Boolean, default: true },
        stats: {
          type: [
            {
              value: { type: String, required: true },
              label: { type: String, required: true },
            },
          ],
          default: [
            { value: '500+',   label: 'Active Members' },
            { value: '7 Days', label: 'Open Weekly'    },
            { value: '5 Star', label: 'Rated Service'  },
          ],
        },
      },
      about: {
        enabled: { type: Boolean, default: false },
        heading: { type: String,  default: 'About Us' },
        content: { type: String,  default: ''         },
        image  : { type: String,  default: null        },
      },
      gallery: {
        enabled: { type: Boolean, default: false },
        images : {
          type: [
            {
              url    : { type: String, required: true },
              caption: { type: String, default: ''    },
            },
          ],
          default: [],
        },
      },
      testimonials: {
        enabled: { type: Boolean, default: false },
        items  : {
          type: [
            {
              name  : { type: String,  required: true        },
              role  : { type: String,  default: ''           },
              quote : { type: String,  required: true        },
              photo : { type: String,  default: null         },
              rating: { type: Number,  min: 1, max: 5, default: 5 },
            },
          ],
          default: [],
        },
      },
      faqs: {
        enabled: { type: Boolean, default: false },
        items  : {
          type: [
            {
              question: { type: String, required: true },
              answer  : { type: String, required: true },
            },
          ],
          default: [],
        },
      },
      sectionLabels: {
        facilitiesEyebrow  : { type: String, default: 'What we offer'                     },
        facilitiesHeading  : { type: String, default: 'Facilities built for performance'  },
        facilitiesIntro    : { type: String, default: ''                                  },
        plansEyebrow       : { type: String, default: 'Membership'                        },
        plansHeading       : { type: String, default: 'Choose a plan that fits your goals'},
        plansIntro         : { type: String, default: ''                                  },
        contactEyebrow     : { type: String, default: 'Visit us'                          },
        contactHeading     : { type: String, default: 'Get in touch'                      },
        contactIntro       : { type: String, default: ''                                  },
        aboutEyebrow       : { type: String, default: 'Our Story'                         },
        aboutHeading       : { type: String, default: 'About Us'                          },
        galleryEyebrow     : { type: String, default: 'Gallery'                           },
        galleryHeading     : { type: String, default: 'See Our Space'                     },
        testimonialsEyebrow: { type: String, default: 'Testimonials'                      },
        testimonialsHeading: { type: String, default: 'What Our Members Say'              },
        faqsEyebrow        : { type: String, default: 'FAQs'                              },
        faqsHeading        : { type: String, default: 'Frequently Asked Questions'        },
      },
      sectionOrder: {
        type   : [String],
        default: ['hero', 'facilities', 'plans', 'contact'],
      },
      visibleSections: {
        facilities  : { type: Boolean, default: true  },
        plans       : { type: Boolean, default: true  },
        about       : { type: Boolean, default: false },
        gallery     : { type: Boolean, default: false },
        testimonials: { type: Boolean, default: false },
        faqs        : { type: Boolean, default: false },
        contact     : { type: Boolean, default: true  },
      },
    },

    socialLinks: {
      facebook : { type: String, default: null },
      instagram: { type: String, default: null },
      twitter  : { type: String, default: null },
      youtube  : { type: String, default: null },
      tiktok   : { type: String, default: null },
    },
    bookingPolicy: {
  tentativeHoldHours: {
    farFuture: { type: Number, default: 6 },
    nearFuture: { type: Number, default: 3 },
    sameDay   : { type: Number, default: 1 },
    immediate : { type: Number, default: 0 },
    broadcastEnabled: { type: Boolean, default: true },
  },
  cancellationCutoffMinutes: { type: Number, default: 60 },
  gracePeriodMinutes       : { type: Number, default: 15},
  deposits: {
    new      : { type: Number, default: 0 },
    trusted  : { type: Number, default: 0 },
    average  : { type: Number, default: 30 },
    highRisk : { type: Number, default: 100 },
  },
  contactForCancellation: {
    phone   : { type: String, default: null },
    whatsapp: { type: String, default: null },
  },
},

    subscriptionPlan  : { type: String, enum: ['basic','pro','enterprise'], default: 'basic'  },
    subscriptionStatus: { type: String, enum: ['active','grace','suspended','cancelled'], default: 'active' },
    nextBillingDate   : { type: Date,   default: null    },
    isActive          : { type: Boolean, default: true   },
  },
  { timestamps: true }
)

centerSchema.index({ customDomain: 1  })
centerSchema.index({ ownerUserId : 1  })
centerSchema.index({ subscriptionStatus: 1 })

const Center = mongoose.model('Center', centerSchema)
export default Center