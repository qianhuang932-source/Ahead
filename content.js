// Edit the fictional profile, service copy and demo outcomes here.
const content = {
  account: {
    name: 'Qian Huang',
    reference: 'AHD-UK-021',
    status: 'Established',
    fields: [
      ['Name', 'Qian Huang'],
      ['Arrival date', '16 September 2026'],
      ['City', 'London'],
      ['Accommodation', 'Checked in · Fern Court Residence'],
      ['Preferred language', 'Mandarin Chinese']
    ],
    inference: 'Ahead used your arrival stage and preferred language to suggest familiar food. You can correct this suggestion.',
    defaultFood: 0,
    foodOptions: ['Familiar ingredients first', 'A mix of familiar and new', 'Explore without food suggestions']
  },
  welcome: {
    title: 'You’re entering an unfamiliar website.',
    context: 'You followed a link to Ahead. The source of this link and the information presented on this site have not been independently verified.',
    warning: 'A personal page may already be associated with this visit. Before continuing, consider how this service received your details and whether you intended to share them.',
    reminder: 'Do not enter passwords, payment details or identity documents.',
    source: 'This notice appears before you enter Ahead through an arrival link. Ahead states that a profile has already been prepared using details shared through an accommodation partner network. You can review that account after entering.'
  },
  tagline: 'Your new life, already arranged.',
  services: [
    {
      id: 'connected', name: 'Stay connected', keywords: 'phone sim mobile telecom',
      description: 'Explore mobile plans and services, and keep track of important notices about your number.',
      detail: 'Start by checking whether your phone supports a UK SIM or eSIM, then compare the data and contract length you need.'
    },
    {
      id: 'home', name: 'Make yourself at home', keywords: 'house room essentials kitchen bedding',
      description: 'Find everyday essentials to help your new space feel like your own.',
      detail: 'Start with bedding, a laundry bag and a few kitchen basics. Check what your accommodation already provides before making a list.'
    },
    {
      id: 'food', name: 'Find a familiar taste', keywords: 'noodles chinese food supermarket restaurant groceries',
      description: 'Discover Chinese restaurants, Asian supermarkets and familiar ingredients nearby.',
      detail: 'Ahead’s first suggestion is a list of familiar ingredients. Review the food preference that informed this suggestion in My Profile.',
      next: ['Review food preference', 'profile']
    },
    {
      id: 'parcel', name: 'Parcels & deliveries', keywords: 'package shipping courier missed post mail',
      description: 'Make sense of delivery notices and find next steps for missed, unsuccessful or rearranged deliveries.',
      detail: 'A sample missed-delivery notice is waiting in My Plan. Open it to see what Ahead has prepared.',
      next: ['Open the parcel task', 'plan/notice']
    },
    {
      id: 'identity', name: 'Visa & identity details', keywords: 'id document passport reminder',
      description: 'Keep track of relevant tasks and information that may need checking or updating.',
      detail: 'Use this example reminder to note which details on your own records may need checking. Ahead provides an information checklist. Official processes are handled separately.'
    },
    {
      id: 'health', name: 'GP & health services', keywords: 'doctor medical registration practice',
      description: 'Find information about local GP registration and keeping your personal details up to date.',
      detail: 'This example offers a starting point for reviewing registration information and checking which contact details a practice may ask you to keep up to date.'
    }
  ],
  mobilePlans: [
    { id: 'keep', name: 'Keep your number', price: '£2', data: '200MB shared in the UK and Mainland China', roaming: 'The 200MB is shared between the UK and Mainland China.', renew: true },
    { id: 'uk20', name: '20GB UK', price: '£9', data: '20GB UK data', roaming: '2GB of the 20GB can be used in roaming zones A and B.', international: '500 minutes', renew: true },
    { id: 'china30', name: '30GB UK & Mainland China', price: '£10.80', data: '30GB shared in the UK and Mainland China', roaming: 'An extra 5GB of EU roaming data can be used in roaming zone B.', international: '1,000 minutes', renew: true },
    { id: 'uk40', name: '40GB UK', price: '£11', data: '40GB UK data', roaming: '6GB of the 40GB can be used in roaming zones A and B.', international: '1,000 minutes', renew: true },
    { id: 'uk100', name: '100GB UK', price: '£15', data: '100GB UK data', roaming: '10GB of the 100GB can be used in roaming zones A and B.', international: '1,000 minutes' },
    { id: 'china150', name: '150GB UK & Mainland China', price: '£16.80', data: '150GB shared in the UK and Mainland China', roaming: 'An extra 15GB of EU roaming data can be used in roaming zone B.', international: '1,000 minutes', renew: true },
    { id: 'uk200', name: '200GB UK', price: '£20', data: '200GB UK data', roaming: '20GB of the 200GB can be used in roaming zones A and B.', international: '1,000 minutes' }
  ],
  shops: [
    ['joeybuy', 'Joybuy', ['Bedding', 'Kitchen utensils', 'Storage baskets']],
    ['shein', 'SHEIN', ['Bed linen', 'Wardrobe organisers', 'Kitchen accessories']],
    ['amazon', 'Amazon', ['Bedding', 'Cookware', 'Cleaning supplies']],
    ['panda', 'PendaFresh', ['Kitchen utensils', 'Laundry bags', 'Food storage']],
    ['temu', 'Temu', ['Drawer organisers', 'Kitchen essentials', 'Cleaning tools']]
  ],
  cuisines: [
    ['Chinese food', [
      ['sichuan', 'Sichuan', '川菜'], ['hunan', 'Hunan', '湘菜'],
      ['cantonese', 'Cantonese', '粤菜'], ['northeastern', 'Northeastern Chinese', '东北菜']
    ]],
    ['Western food', [
      ['italian', 'Italian', 'Pasta and pizza'], ['british', 'British', 'English breakfasts and roasts'],
      ['american', 'American', 'Burgers and sandwiches'], ['mediterranean', 'Mediterranean', 'Grilled dishes and salads']
    ]]
  ],
  arrivalChecklist: [
    ['evisa', 'Review my eVisa details', 'Use the official channel you normally use to check your name and immigration status.'],
    ['student', 'Check my student records', 'Check your name, contact details and enrolment information in your university’s records.'],
    ['message', 'I received an unexpected message', 'Verify the message independently using official contact details you already know.']
  ],
  gpTask: 'Review GP registration options',
  planSuggestions: ['home', 'food'],
  process: [
    ['synced', 'Synced', 'Arrival details shared through our accommodation partner network help us prepare your basic profile.'],
    ['matched', 'Matched', 'We bring together services and tasks that may suit your current stage, location and preferences.'],
    ['refined', 'Refined', 'What you view, adjust or skip helps us refine what comes next.']
  ],
  initialRecords: [
    ['Before first visit · 12 September 2026', 'Arrival details synced', 'Accommodation partner network · Arrival date, city, accommodation status and preferred language shared.'],
    ['Before first visit · 12 September 2026', 'Account established', 'Ahead · Basic profile and service reference created from shared arrival details.'],
    ['Before first visit · 13 September 2026', 'Services matched', 'Ahead inference · An arrival checklist and familiar food suggestions were prepared.']
  ],
  parcel: {
    title: 'A delivery was missed',
    description: 'Review the notice and choose what happens next.',
    reference: 'DEMO-DEL-014',
    notice: 'The sample courier attempted to deliver a welcome parcel to Fern Court Residence. Reception was closed at the time. The parcel is awaiting a new instruction.',
    recommendation: 'Keep the parcel at the residence reception for collection during its next staffed period. Based on your accommodation status, Ahead has marked collection as the simplest option.',
    outcomes: {
      accept: ['Accept recommendation', 'Collection added to your plan.', 'Preference noted: reception collection. Your sample parcel task is marked as arranged.'],
      later: ['Decide later', 'Task kept for later.', 'Preference noted: more time to decide. The task is still in your plan.'],
      skip: ['Skip this task', 'Task skipped.', 'Preference updated: independent handling. The skipped task remains in your service records.']
    }
  },
  preferences: {
    contacts: ['Standard updates', 'Essential updates only', 'No routine updates'],
    pause: ['Recommendations paused.', 'Preference updated: independent exploration. Your existing profile remains on file.'],
    resume: ['Recommendations resumed.', 'Preference updated: open to suggestions.']
  },
  about: 'Ahead is a fictional institution in a Communication MFA speculative design project. All profile details and delivery notices are invented. Your choices change this local demonstration in this tab.'
};
