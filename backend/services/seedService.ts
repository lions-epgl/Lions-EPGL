import {
  AdminUser,
  Announcement,
  Banner,
  Blog,
  Brand,
  CompanyProfile,
  CompanySettings,
  ContactInquiry,
  Faq,
  HappyClient,
  MissionVision,
  Product,
  ProductCategory,
  TeamMember,
} from "@/backend/models";
import { hashPassword } from "@/backend/utils/password";
import { DEFAULT_ROLE_PERMISSIONS } from "@/config/roles";

export async function seedDatabaseIfEmpty(force = false): Promise<void> {
  const existingUserCount = await AdminUser.countDocuments();
  if (existingUserCount > 0 && !force) {
    return;
  }

  // 1. Seed Admin Users
  if ((await AdminUser.countDocuments()) === 0) {
    const superHash = await hashPassword("Admin@12345");
    const editorHash = await hashPassword("Editor@12345");
    await AdminUser.insertMany([
      {
        name: "Engr. Tariqul Islam",
        phone: "+880 1711-000101",
        email: "superadmin@lionsepgl.com",
        position: "Managing Director & Chief Engineer",
        passwordHash: superHash,
        role: "super_admin",
        permissions: DEFAULT_ROLE_PERMISSIONS.super_admin,
        isActive: true,
      },
      {
        name: "Nusrat Jahan",
        phone: "+880 1711-000102",
        email: "admin@lionsepgl.com",
        position: "Operations & Content Manager",
        passwordHash: editorHash,
        role: "admin",
        permissions: DEFAULT_ROLE_PERMISSIONS.admin,
        isActive: true,
      },
    ]);
  }

  // 2. Company Settings (Singleton)
  await CompanySettings.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        companyName: "Lions Elevator and Power Generation Limited",
        tagline: "Precision Vertical Mobility & Sustainable Power Engineering",
        logoUrl: "/images/logo.svg",
        faviconUrl: "/favicon.ico",
        address:
          "House 42, Road 11, Sector 07, Uttara Commercial Area, Dhaka 1230, Bangladesh",
        phoneNumbers: ["+880 1711-889900", "+880 2-58954321"],
        emails: ["info@lionsepgl.com", "sales@lionsepgl.com"],
        officeHours: "Saturday – Thursday: 9:00 AM – 6:30 PM",
        googleMapsUrl: "https://maps.google.com/?q=Uttara+Dhaka+Bangladesh",
        googleMapsEmbedUrl:
          "https://www.google.com/maps?q=Uttara%20Sector%207%20Dhaka&output=embed",
        mapLat: 23.8698,
        mapLng: 90.3984,
        facebookUrl: "https://facebook.com/lionsepgl",
        linkedinUrl: "https://linkedin.com/company/lionsepgl",
        whatsappNumber: "+8801711889900",
        youtubeUrl: "https://youtube.com/@lionsepgl",
        footerDescription:
          "Lions Elevator and Power Generation Limited is a premier engineering company delivering passenger & cargo lifts, grid-tied solar plants, electrical substations, diesel generators, and industrial ventilation systems.",
        defaultSeoTitle:
          "Lions Elevator and Power Generation Limited | Elevators, Solar & Power Engineering",
        defaultSeoDescription:
          "Trusted provider of passenger elevators, cargo lifts, solar panels & net meters, HT/LT electrical substations, and power generation equipment.",
        privacyPolicyHtml:
          "<h2>Privacy Policy</h2><p>Lions Elevator and Power Generation Limited respects your privacy. Contact inquiry details submitted through our website are used exclusively to respond to project requests, quotations, and engineering support inquiries.</p>",
        termsConditionsHtml:
          "<h2>Terms &amp; Conditions</h2><p>All product specifications, pricing estimates, and installation timelines are subject to formal site survey and engineering contract confirmation.</p>",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // 3. Announcements
  if ((await Announcement.countDocuments()) === 0) {
    await Announcement.insertMany([
      {
        type: "phone",
        text: "+880 1711-889900",
        value: "+8801711889900",
        link: "tel:+8801711889900",
        displayOrder: 1,
        isActive: true,
      },
      {
        type: "email",
        text: "info@lionsepgl.com",
        value: "info@lionsepgl.com",
        link: "mailto:info@lionsepgl.com",
        displayOrder: 2,
        isActive: true,
      },
      {
        type: "announcement",
        text: "24/7 Emergency Elevator Maintenance & Substation Support Available Across Bangladesh",
        displayOrder: 3,
        isActive: true,
      },
      {
        type: "announcement",
        text: "Turnkey Commercial Solar + Net Metering Packages Now Open for Q4 Booking",
        displayOrder: 4,
        isActive: true,
      },
    ]);
  }

  // 4. Hero Banners
  if ((await Banner.countDocuments()) === 0) {
    await Banner.insertMany([
      {
        title: "Next-Generation Passenger & Cargo Elevators",
        subtitle: "Precision Vertical Transportation Engineering",
        description:
          "Machine-room-less (MRL) passenger lifts, hospital bed elevators, and heavy-duty freight lifts engineered for safety, ride comfort, and low energy consumption.",
        imageUrl: "/images/banner-elevator.svg",
        primaryCtaText: "Explore Lift Solutions",
        primaryCtaLink: "/products/lifts",
        secondaryCtaText: "Request Quote",
        secondaryCtaLink: "/contact",
        displayOrder: 1,
        isActive: true,
      },
      {
        title: "Industrial Solar Energy & Smart Net Metering",
        subtitle: "Tier-1 Photovoltaic Arrays & Hybrid Inverters",
        description:
          "High-efficiency monocrystalline solar systems, rooftop commercial plants, and approved bidirectional solar meters built to slash industrial electricity costs.",
        imageUrl: "/images/banner-solar.svg",
        primaryCtaText: "View Solar Products",
        primaryCtaLink: "/products/solar",
        secondaryCtaText: "Schedule Site Survey",
        secondaryCtaLink: "/contact",
        displayOrder: 2,
        isActive: true,
      },
      {
        title: "Turnkey Electrical Substations & Power Generation",
        subtitle: "HT/LT Switchgear, Transformers & Diesel Generators",
        description:
          "Complete 11kV/33kV substation installation, PFI panels, and soundproof industrial diesel generators backed by certified electrical engineers.",
        imageUrl: "/images/banner-power.svg",
        primaryCtaText: "Explore Substations",
        primaryCtaLink: "/products/substation",
        secondaryCtaText: "About Our Engineering",
        secondaryCtaLink: "/about",
        displayOrder: 3,
        isActive: true,
      },
    ]);
  }

  // 5. Company Profile (Singleton)
  await CompanyProfile.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        companyName: "Lions Elevator and Power Generation Limited",
        shortIntro:
          "Integrated vertical transportation, renewable solar energy, and high-voltage power infrastructure under one roof.",
        homeDescription:
          "Lions Elevator and Power Generation Limited combines European-grade elevator technology with industrial power engineering. From residential and hospital lifts to commercial solar plants and turnkey electrical substations, our certified engineering team handles design, supply, installation, and lifecycle maintenance.",
        fullDescriptionHtml:
          "<h2>Engineering Excellence Across Mobility &amp; Power</h2><p><strong>Lions Elevator and Power Generation Limited (LEPGL)</strong> is a multidisciplinary engineering enterprise serving residential towers, commercial complexes, hospitals, garments factories, and industrial parks.</p><p>Our core strength lies in unified electro-mechanical delivery: developers and facility owners rely on us as a single accountable partner for vertical transportation, backup power generation, substation commissioning, and rooftop solar integration.</p>",
        backgroundHtml:
          "<p>Founded by veteran electrical and mechanical engineers, LEPGL was established to close the gap between equipment supply and dependable post-installation engineering support. Every system we supply undergoes strict load, insulation, and safety verification before handover.</p>",
        historyHtml:
          "<p>Starting with industrial power distribution and standby generator servicing, the company expanded into high-rise passenger &amp; cargo elevators, industrial ventilation fans, and grid-tied solar PV engineering—completing hundreds of successful installations nationwide.</p>",
        overviewHtml:
          "<p>With dedicated teams for Elevator Erection, Substation Testing, Solar EPC, and 24/7 Preventive Maintenance, LEPGL guarantees rapid response times and genuine OEM spare parts availability.</p>",
        areasOfExpertise: [
          "Passenger, Hospital & Cargo Elevator Installation",
          "Grid-Tied & Hybrid Solar PV Systems & Solar Meters",
          "11kV / 33kV Electrical Substations & Switchgear",
          "Industrial Diesel & Gas Power Generators",
          "HVLS & Industrial Exhaust Fan Systems",
          "24/7 AMC & Modernization Services",
        ],
        homeImageUrl: "/images/company-about.svg",
        aboutBannerUrl: "/images/banner-power.svg",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // 6. Mission & Vision (Singleton)
  await MissionVision.findOneAndUpdate(
    { singletonKey: "primary" },
    {
      $setOnInsert: {
        singletonKey: "primary",
        missionTitle: "Our Mission",
        missionDescriptionHtml:
          "<p>To engineer, supply, and maintain world-class elevator systems, solar energy plants, and power distribution infrastructure that prioritize <strong>human safety</strong>, <strong>energy efficiency</strong>, and <strong>uninterrupted uptime</strong> for every client.</p><ul><li>Adhere strictly to EN-81, IEC, and national electrical safety codes.</li><li>Deliver transparent pricing and verifiable OEM components.</li><li>Maintain rapid 24/7 emergency response and preventive maintenance.</li></ul>",
        missionImageUrl: "/images/banner-elevator.svg",
        visionTitle: "Our Vision",
        visionDescriptionHtml:
          "<p>To be the region&apos;s benchmark electro-mechanical engineering partner—accelerating the transition toward <strong>smart vertical mobility</strong> and <strong>clean, resilient industrial power</strong>.</p><p>We envision modern skylines powered by sustainable solar microgrids and connected to precision-engineered elevator systems built to last decades.</p>",
        visionImageUrl: "/images/banner-solar.svg",
      },
    },
    { upsert: true, returnDocument: "after" }
  );

  // 7. Partner Brands
  if ((await Brand.countDocuments()) === 0) {
    await Brand.insertMany([
      {
        name: "Fuji Precision Lift",
        logoUrl: "/images/brand-fuji.svg",
        websiteUrl: "https://example.com",
        displayOrder: 1,
        isActive: true,
      },
      {
        name: "Siemens Power Gear",
        logoUrl: "/images/brand-siemens.svg",
        websiteUrl: "https://example.com",
        displayOrder: 2,
        isActive: true,
      },
      {
        name: "LONGi Solar Tech",
        logoUrl: "/images/brand-longi.svg",
        websiteUrl: "https://example.com",
        displayOrder: 3,
        isActive: true,
      },
      {
        name: "Perkins Power Systems",
        logoUrl: "/images/brand-perkins.svg",
        websiteUrl: "https://example.com",
        displayOrder: 4,
        isActive: true,
      },
      {
        name: "ABB Grid Solutions",
        logoUrl: "/images/brand-abb.svg",
        websiteUrl: "https://example.com",
        displayOrder: 5,
        isActive: true,
      },
      {
        name: "Sungrow Inverters",
        logoUrl: "/images/brand-sungrow.svg",
        websiteUrl: "https://example.com",
        displayOrder: 6,
        isActive: true,
      },
    ]);
  }

  // 8. Team Members
  if ((await TeamMember.countDocuments()) === 0) {
    await TeamMember.insertMany([
      {
        fullName: "Engr. Tariqul Islam",
        phone: "+880 1711-000101",
        email: "tariqul@lionsepgl.com",
        designation: "Managing Director & Chief Engineer",
        bloodGroup: "O+",
        address: "Uttara Sector 7, Dhaka",
        profileImageUrl: "/images/team-1.svg",
        shortDescription:
          "18+ years leading turnkey high-rise elevator installations and 33kV industrial substation projects.",
        linkedinUrl: "https://linkedin.com",
        facebookUrl: "https://facebook.com",
        displayOrder: 1,
        isActive: true,
      },
      {
        fullName: "Engr. Farhana Rahman",
        phone: "+880 1711-000202",
        email: "farhana@lionsepgl.com",
        designation: "Head of Solar & Renewable Energy",
        bloodGroup: "A+",
        address: "Banani, Dhaka",
        profileImageUrl: "/images/team-2.svg",
        shortDescription:
          "Certified solar EPC specialist overseeing MW-scale rooftop solar and smart net-metering deployments.",
        linkedinUrl: "https://linkedin.com",
        facebookUrl: "https://facebook.com",
        displayOrder: 2,
        isActive: true,
      },
      {
        fullName: "Engr. Mahmudul Hasan",
        phone: "+880 1711-000303",
        email: "mahmud@lionsepgl.com",
        designation: "Lead Elevator Operations Engineer",
        bloodGroup: "B+",
        address: "Mirpur DOHS, Dhaka",
        profileImageUrl: "/images/team-3.svg",
        shortDescription:
          "Specialist in VVVF traction systems, MRL lift erection, safety brake calibration, and modernization.",
        linkedinUrl: "https://linkedin.com",
        facebookUrl: "https://facebook.com",
        displayOrder: 3,
        isActive: true,
      },
      {
        fullName: "Engr. Rafiqul Alam",
        phone: "+880 1711-000404",
        email: "rafiq@lionsepgl.com",
        designation: "Senior Substation & Generator Engineer",
        bloodGroup: "AB+",
        address: "Dhanmondi, Dhaka",
        profileImageUrl: "/images/team-4.svg",
        shortDescription:
          "Oversees HT/LT switchgear testing, transformer commissioning, and ATS synchronization.",
        linkedinUrl: "https://linkedin.com",
        facebookUrl: "https://facebook.com",
        displayOrder: 4,
        isActive: true,
      },
      {
        fullName: "Sadia Afrin",
        phone: "+880 1711-000505",
        email: "sadia@lionsepgl.com",
        designation: "Project Coordinator & Client Relations",
        bloodGroup: "O-",
        address: "Bashundhara R/A, Dhaka",
        profileImageUrl: "/images/team-5.svg",
        shortDescription:
          "Coordinates project schedules, site readiness inspections, and AMC client care.",
        linkedinUrl: "https://linkedin.com",
        facebookUrl: "https://facebook.com",
        displayOrder: 5,
        isActive: true,
      },
    ]);
  }

  // 9. Happy Clients
  if ((await HappyClient.countDocuments()) === 0) {
    await HappyClient.insertMany([
      {
        clientName: "Greenfield Heights Residences",
        imageUrl: "/images/client-1.svg",
        purchasedProductOrService: "2x 10-Passenger MRL Elevators & AMC",
        rating: 5,
        testimonial:
          "Smooth installation ahead of schedule. Ride comfort is whisper-quiet and the maintenance team responds within hours whenever needed.",
        projectName: "14-Story Residential Tower, Uttara",
        displayOrder: 1,
        isActive: true,
      },
      {
        clientName: "Apex Knitwear & Textiles Ltd.",
        imageUrl: "/images/client-2.svg",
        purchasedProductOrService: "250 kWp Rooftop Solar + 1000 kVA Substation",
        rating: 5,
        testimonial:
          "Lions EPGL handled both our factory substation upgrade and rooftop solar plant seamlessly, reducing monthly daytime grid bills by over 35%.",
        projectName: "Gazipur Industrial Zone",
        displayOrder: 2,
        isActive: true,
      },
      {
        clientName: "CityCare Specialized Hospital",
        imageUrl: "/images/client-3.svg",
        purchasedProductOrService: "1600kg Hospital Bed Elevator + 500 kVA Generator",
        rating: 5,
        testimonial:
          "Precision leveling for stretchers and instant ATS backup generator changeover have made our critical care operations completely reliable.",
        projectName: "Medical Wing Expansion",
        displayOrder: 3,
        isActive: true,
      },
      {
        clientName: "Horizon Commercial Plaza",
        imageUrl: "/images/client-4.svg",
        purchasedProductOrService: "Capsule Scenic Lift & Industrial Ventilation Fans",
        rating: 4.9,
        testimonial:
          "Outstanding engineering professionalism from shaft design consultation through final safety certification.",
        projectName: "Commercial Atrium Project",
        displayOrder: 4,
        isActive: true,
      },
    ]);
  }

  // 10. Product Categories
  let categories = await ProductCategory.find().lean();
  if (categories.length === 0) {
    categories = await ProductCategory.insertMany([
      {
        name: "Lifts",
        slug: "lifts",
        description:
          "Passenger elevators, hospital bed lifts, capsule panoramic lifts, and heavy-duty cargo elevators.",
        imageUrl: "/images/cat-lifts.svg",
        displayOrder: 1,
        isActive: true,
      },
      {
        name: "Solar",
        slug: "solar",
        description:
          "Monocrystalline Tier-1 solar panels, hybrid/on-grid inverters, and bidirectional solar net meters.",
        imageUrl: "/images/cat-solar.svg",
        displayOrder: 2,
        isActive: true,
      },
      {
        name: "Fans",
        slug: "fans",
        description:
          "HVLS industrial ceiling fans, high-static exhaust blowers, and elevator cabin ventilation fans.",
        imageUrl: "/images/cat-fans.svg",
        displayOrder: 3,
        isActive: true,
      },
      {
        name: "Substation",
        slug: "substation",
        description:
          "11kV/0.415kV transformers, HT/LT switchgear panels, VCBs, and automatic PFI capacitor banks.",
        imageUrl: "/images/cat-substation.svg",
        displayOrder: 4,
        isActive: true,
      },
      {
        name: "Power Generation",
        slug: "power-generation",
        description:
          "Soundproof diesel generators, gas gensets, and automated ATS synchronization systems.",
        imageUrl: "/images/cat-power.svg",
        displayOrder: 5,
        isActive: true,
      },
      {
        name: "Electrical Equipment",
        slug: "electrical-equipment",
        description:
          "AVR voltage stabilizers, lift ARD rescue devices, distribution boards, and industrial protection gear.",
        imageUrl: "/images/cat-equipment.svg",
        displayOrder: 6,
        isActive: true,
      },
    ]);
  }

  const catMap = new Map(categories.map((c) => [c.slug, c._id]));

  // 11. Products (12 realistic products, 8 featured)
  if ((await Product.countDocuments()) === 0) {
    await Product.insertMany([
      {
        name: "Lions VVVF MRL 8-Passenger Elevator",
        slug: "lions-vvvf-mrl-8-passenger-elevator",
        category: catMap.get("lifts"),
        brand: "Fuji Precision Lift",
        modelName: "LE-MRL-630",
        capacity: "630 kg / 8 Persons",
        dimensions: "Shaft: 1800 x 1800 mm | Cabin: 1100 x 1400 mm",
        powerRequirements: "3-Phase 415V, 50Hz, 5.5 kW Gearless",
        material: "Hairline Stainless Steel (SS 304) with Etched Mirror",
        shortDescription:
          "Energy-saving machine-room-less passenger lift with permanent magnet gearless traction and ARD.",
        fullDescriptionHtml:
          "<p>Engineered for mid-rise residential and commercial buildings, the LE-MRL-630 eliminates the need for a dedicated machine room while delivering whisper-quiet travel and precise floor leveling.</p><ul><li>Permanent Magnet Synchronous Gearless Motor</li><li>Integrated Automatic Rescue Device (ARD)</li><li>Multi-beam infrared door safety curtain</li></ul>",
        regularPrice: 2450000,
        discountedPrice: 2290000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.9,
        mainImageUrl: "/images/prod-lift-passenger.svg",
        galleryImages: [
          { url: "/images/prod-lift-passenger.svg" },
          { url: "/images/banner-elevator.svg" },
        ],
        specifications: [
          { key: "Rated Speed", value: "1.0 – 1.75 m/s" },
          { key: "Drive Control", value: "Closed-Loop VVVF Vector Drive" },
          { key: "Max Stops", value: "Up to 20 Floors" },
          { key: "Safety Standard", value: "EN 81-20 / EN 81-50 Compliant" },
        ],
        warrantyPeriod: "24 Months Comprehensive Equipment Warranty",
        guaranteeInfo: "100% genuine OEM traction motor & controller guarantee",
        serviceConditions: "Includes 12 months complimentary preventive servicing",
        afterSalesService: "24/7 emergency breakdown callout within Dhaka Metro",
        installationInfo: "Turnkey shaft guide rail alignment, wiring, and load testing",
        maintenanceInfo: "Monthly lubrication, brake gap, and safety gear inspection",
        deliveryInfo: "6–8 weeks lead time including custom cabin finish",
        availability: "made_to_order",
        isFeatured: true,
        isActive: true,
        displayOrder: 1,
      },
      {
        name: "Heavy-Duty 2000kg Freight & Cargo Lift",
        slug: "heavy-duty-2000kg-freight-cargo-lift",
        category: catMap.get("lifts"),
        brand: "Fuji Precision Lift",
        modelName: "LE-FRT-2000",
        capacity: "2000 kg",
        dimensions: "Cabin: 2200 x 2600 x 2300 mm",
        powerRequirements: "3-Phase 415V, 50Hz, 15 kW",
        material: "Checkered Steel Floor & Reinforced Painted Steel Cabin",
        shortDescription:
          "Industrial goods elevator designed for garments factories, warehouses, and logistics hubs.",
        fullDescriptionHtml:
          "<p>Built to endure continuous industrial pallet loading and forklift traffic with reinforced sill plates and dual-speed center-opening heavy doors.</p>",
        regularPrice: 3250000,
        discountedPrice: 3050000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.8,
        mainImageUrl: "/images/prod-lift-cargo.svg",
        galleryImages: [{ url: "/images/prod-lift-cargo.svg" }],
        specifications: [
          { key: "Rated Speed", value: "0.5 m/s" },
          { key: "Door Opening", value: "1800 x 2200 mm Heavy Bi-Parting" },
          { key: "Overload Protection", value: "110% Electronic Load Cell Cutout" },
        ],
        warrantyPeriod: "18 Months Industrial Warranty",
        guaranteeInfo: "Certified structural load-test certificate provided",
        afterSalesService: "Dedicated factory maintenance crew support",
        installationInfo: "Complete mechanical erection & electrical commissioning",
        availability: "made_to_order",
        isFeatured: true,
        isActive: true,
        displayOrder: 2,
      },
      {
        name: "Hospital Stretcher & Bed Elevator 1600kg",
        slug: "hospital-stretcher-bed-elevator-1600kg",
        category: catMap.get("lifts"),
        brand: "Fuji Precision Lift",
        modelName: "LE-MED-1600",
        capacity: "1600 kg / 21 Persons",
        dimensions: "Cabin: 1400 x 2400 mm",
        powerRequirements: "3-Phase 415V, 11 kW",
        material: "Antibacterial Brushed SS 304",
        shortDescription:
          "Anti-vibration medical bed lift with priority emergency bypass and smooth jerk-free deceleration.",
        fullDescriptionHtml:
          "<p>Purpose-built for hospitals and diagnostic centers to accommodate ICU stretchers, medical carts, and hospital attendants safely.</p>",
        regularPrice: 3100000,
        discountedPrice: null,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.9,
        mainImageUrl: "/images/prod-lift-passenger.svg",
        galleryImages: [{ url: "/images/prod-lift-passenger.svg" }],
        specifications: [
          { key: "Leveling Accuracy", value: "±2 mm" },
          { key: "Hospital Priority Mode", value: "Key-switch Express Call" },
          { key: "Ventilation", value: "Low-noise antibacterial cabin blower" },
        ],
        warrantyPeriod: "24 Months Warranty",
        availability: "made_to_order",
        isFeatured: false,
        isActive: true,
        displayOrder: 3,
      },
      {
        name: "LONGi Hi-MO 6 580W Bifacial Solar Panel",
        slug: "longi-hi-mo-6-580w-bifacial-solar-panel",
        category: catMap.get("solar"),
        brand: "LONGi Solar Tech",
        modelName: "LR5-72HTH-580M",
        capacity: "580 Wp",
        dimensions: "2278 x 1134 x 30 mm",
        powerRequirements: "DC Open Circuit Voltage: 52.21V",
        material: "Anodized Aluminum Frame & Tempered Anti-Reflective Glass",
        shortDescription:
          "High-efficiency HPBC monocrystalline solar module engineered for commercial rooftops and solar parks.",
        fullDescriptionHtml:
          "<p>Tier-1 monocrystalline solar panel delivering up to 22.5% module efficiency and superior low-light performance for tropical climates.</p>",
        regularPrice: 21500,
        discountedPrice: 18900,
        currency: "BDT",
        isNegotiable: false,
        contactForPrice: false,
        rating: 4.9,
        mainImageUrl: "/images/prod-solar-panel.svg",
        galleryImages: [
          { url: "/images/prod-solar-panel.svg" },
          { url: "/images/banner-solar.svg" },
        ],
        specifications: [
          { key: "Module Efficiency", value: "22.5%" },
          { key: "Cell Type", value: "N-Type Monocrystalline (144 Half-Cut)" },
          { key: "Protection Rating", value: "IP68 Junction Box" },
          { key: "Wind / Snow Load", value: "2400 Pa / 5400 Pa" },
        ],
        warrantyPeriod: "12 Years Product / 25 Years Linear Power Warranty",
        guaranteeInfo: "Minimum 87.4% power output guaranteed at year 25",
        installationInfo: "Available with hot-dip galvanized or aluminum mounting structure",
        deliveryInfo: "In stock for immediate dispatch nationwide",
        availability: "in_stock",
        isFeatured: true,
        isActive: true,
        displayOrder: 4,
      },
      {
        name: "3-Phase Smart Bidirectional Solar Net Meter",
        slug: "3-phase-smart-bidirectional-solar-net-meter",
        category: catMap.get("solar"),
        brand: "ABB Grid Solutions",
        modelName: "LE-NM-3P100",
        capacity: "3x230/400V, 10(100)A",
        dimensions: "290 x 175 x 85 mm",
        powerRequirements: "50Hz AC Grid Tied",
        material: "UV-Stabilized Fire-Retardant Polycarbonate",
        shortDescription:
          "Utility-compliant bidirectional smart energy meter for net metering export/import tracking.",
        fullDescriptionHtml:
          "<p>Measures both imported grid energy and exported rooftop solar power accurately with RS485 Modbus & optical port telemetry.</p>",
        regularPrice: 18500,
        discountedPrice: 16500,
        currency: "BDT",
        isNegotiable: false,
        contactForPrice: false,
        rating: 4.7,
        mainImageUrl: "/images/prod-solar-meter.svg",
        galleryImages: [{ url: "/images/prod-solar-meter.svg" }],
        specifications: [
          { key: "Accuracy Class", value: "Class 0.5S Active / Class 2.0 Reactive" },
          { key: "Communication", value: "RS485 / Optical / GSM Ready" },
          { key: "Ingress Protection", value: "IP54 Outdoor Rated" },
        ],
        warrantyPeriod: "36 Months Replacement Warranty",
        availability: "in_stock",
        isFeatured: true,
        isActive: true,
        displayOrder: 5,
      },
      {
        name: "Sungrow 50kW On-Grid Commercial Solar Inverter",
        slug: "sungrow-50kw-on-grid-commercial-solar-inverter",
        category: catMap.get("solar"),
        brand: "Sungrow Inverters",
        modelName: "SG50CX-P2",
        capacity: "50 kW AC Output",
        dimensions: "645 x 575 x 245 mm",
        powerRequirements: "3-Phase 400V AC / 1100V Max DC",
        material: "Die-Cast Aluminum IP66 Enclosure",
        shortDescription:
          "Multi-MPPT string inverter with smart IV curve diagnosis and PID recovery for factory solar plants.",
        fullDescriptionHtml:
          "<p>Designed for commercial and industrial solar installations, featuring 5 independent MPPT trackers and integrated Type II DC/AC surge protection.</p>",
        regularPrice: 385000,
        discountedPrice: 355000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.9,
        mainImageUrl: "/images/prod-solar-panel.svg",
        galleryImages: [{ url: "/images/prod-solar-panel.svg" }],
        specifications: [
          { key: "Max Efficiency", value: "98.5%" },
          { key: "MPPT Count", value: "5 Independent Trackers" },
          { key: "Cooling", value: "Smart Forced Air Cooling" },
        ],
        warrantyPeriod: "5 Years Standard (Extendable to 10 Years)",
        availability: "in_stock",
        isFeatured: false,
        isActive: true,
        displayOrder: 6,
      },
      {
        name: "Lions HVLS 24ft Industrial Warehouse Ceiling Fan",
        slug: "lions-hvls-24ft-industrial-warehouse-ceiling-fan",
        category: catMap.get("fans"),
        brand: "Lions Industrial",
        modelName: "LE-HVLS-7300",
        capacity: "14,500 m³/min Airflow",
        dimensions: "7.3m (24 ft) Diameter | 6 Airfoil Blades",
        powerRequirements: "3-Phase 380-415V, 1.5 kW PMSM",
        material: "6063-T6 Aviation Aluminum Blades",
        shortDescription:
          "High-volume low-speed (HVLS) PMSM industrial ceiling fan covering up to 1,500 sqm per unit.",
        fullDescriptionHtml:
          "<p>Delivers sweeping natural airflow across factory floors, logistics warehouses, and auditoriums while consuming just 1.5 kW.</p>",
        regularPrice: 245000,
        discountedPrice: 218000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.8,
        mainImageUrl: "/images/prod-fan-hvls.svg",
        galleryImages: [{ url: "/images/prod-fan-hvls.svg" }],
        specifications: [
          { key: "Motor Type", value: "Gearless Permanent Magnet Synchronous" },
          { key: "Noise Level", value: "< 38 dBA" },
          { key: "Coverage Area", value: "1,200 – 1,500 sq. meters" },
        ],
        warrantyPeriod: "36 Months Motor & VFD Controller Warranty",
        availability: "in_stock",
        isFeatured: true,
        isActive: true,
        displayOrder: 7,
      },
      {
        name: "1000 kVA 11/0.415kV Complete Electrical Substation",
        slug: "1000-kva-11-0415kv-complete-electrical-substation",
        category: catMap.get("substation"),
        brand: "Siemens Power Gear",
        modelName: "LE-SS-1000",
        capacity: "1000 kVA",
        dimensions: "Custom Substation Bay Layout",
        powerRequirements: "11kV Primary / 415V Secondary, 50Hz",
        material: "Copper-Wound Oil-Immersed / Dry-Type Transformer + CRCA Panels",
        shortDescription:
          "Turnkey 1000 kVA substation package with VCB HT panel, transformer, LT switchgear, and 600 kVAR PFI.",
        fullDescriptionHtml:
          "<p>Complete grid-ready industrial substation package engineered to DESCO/DPDC/REB/PDB specifications, including full earthing grid and protection relay testing.</p>",
        regularPrice: 3950000,
        discountedPrice: 3750000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 5.0,
        mainImageUrl: "/images/prod-substation.svg",
        galleryImages: [
          { url: "/images/prod-substation.svg" },
          { url: "/images/banner-power.svg" },
        ],
        specifications: [
          { key: "HT Switchgear", value: "11kV Vacuum Circuit Breaker (VCB)" },
          { key: "PFI Panel", value: "600 kVAR Automatic Detuned Capacitor Bank" },
          { key: "Busbar", value: "1600A Electrolytic Copper Busbar" },
          { key: "Testing", value: "Oil BDV, Megger & Relay Injection Test Included" },
        ],
        warrantyPeriod: "24 Months Substation Warranty",
        installationInfo: "Full civil pad coordination, cabling, and utility inspection support",
        availability: "made_to_order",
        isFeatured: true,
        isActive: true,
        displayOrder: 8,
      },
      {
        name: "500 kVA Automatic PFI & LT Distribution Panel",
        slug: "500-kva-automatic-pfi-lt-distribution-panel",
        category: catMap.get("substation"),
        brand: "ABB Grid Solutions",
        modelName: "LE-LT-500PFI",
        capacity: "500 kVA / 300 kVAR PFI",
        dimensions: "2100 x 1800 x 800 mm",
        powerRequirements: "415V 3-Phase 4-Wire, 50Hz",
        material: "2mm Powder-Coated CRCA Sheet Steel",
        shortDescription:
          "Microprocessor-controlled 12-step Power Factor Improvement (PFI) & Main LT switchgear board.",
        fullDescriptionHtml:
          "<p>Eliminates reactive power utility penalties and stabilizes factory voltage profiles using heavy-duty cylindrical capacitors and MCCB feeders.</p>",
        regularPrice: 680000,
        discountedPrice: 635000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.8,
        mainImageUrl: "/images/prod-substation.svg",
        galleryImages: [{ url: "/images/prod-substation.svg" }],
        specifications: [
          { key: "Main Incomer", value: "800A ACB / MCCB" },
          { key: "PFI Stages", value: "12-Step Microprocessor Controller" },
          { key: "Protection", value: "IP42 Dust & Vermin Proof" },
        ],
        warrantyPeriod: "18 Months Warranty",
        availability: "in_stock",
        isFeatured: false,
        isActive: true,
        displayOrder: 9,
      },
      {
        name: "Perkins 250 kVA Silent Diesel Generator",
        slug: "perkins-250-kva-silent-diesel-generator",
        category: catMap.get("power-generation"),
        brand: "Perkins Power Systems",
        modelName: "LE-DG-250P",
        capacity: "250 kVA / 200 kW Prime",
        dimensions: "3850 x 1350 x 2100 mm",
        powerRequirements: "400/230V, 50Hz, 1500 RPM",
        material: "Acoustic Weatherproof Canopy (72 dBA @ 7m)",
        shortDescription:
          "UK-origin Perkins engine coupled with Stamford brushless alternator and DeepSea AMF/ATS panel.",
        fullDescriptionHtml:
          "<p>Reliable prime and standby power generation unit designed for commercial towers, hospitals, and continuous manufacturing facilities.</p>",
        regularPrice: 4450000,
        discountedPrice: 4220000,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: false,
        rating: 4.9,
        mainImageUrl: "/images/prod-generator.svg",
        galleryImages: [
          { url: "/images/prod-generator.svg" },
          { url: "/images/banner-power.svg" },
        ],
        specifications: [
          { key: "Engine", value: "Perkins 1106A-70TAG4 / 1506A Series" },
          { key: "Alternator", value: "Stamford Brushless IP23" },
          { key: "Controller", value: "DeepSea DSE7320 Auto Mains Failure" },
          { key: "Fuel Tank", value: "450L Integrated Base Tank" },
        ],
        warrantyPeriod: "24 Months or 2000 Operating Hours",
        afterSalesService: "Scheduled 250-hour filter & oil maintenance contracts available",
        availability: "in_stock",
        isFeatured: true,
        isActive: true,
        displayOrder: 10,
      },
      {
        name: "Cummins 500 kVA Industrial Standby Generator",
        slug: "cummins-500-kva-industrial-standby-generator",
        category: catMap.get("power-generation"),
        brand: "Perkins Power Systems",
        modelName: "LE-DG-500C",
        capacity: "500 kVA / 400 kW",
        dimensions: "4800 x 1650 x 2350 mm",
        powerRequirements: "415V, 50Hz, 3-Phase",
        material: "Heavy Acoustic Sound-Attenuated Enclosure",
        shortDescription:
          "High-capacity industrial diesel genset with motorized ATS synchronization capability.",
        fullDescriptionHtml:
          "<p>Engineered for heavy industrial loads, elevator banks, and chillers with rapid step-load acceptance.</p>",
        regularPrice: null,
        discountedPrice: null,
        currency: "BDT",
        isNegotiable: true,
        contactForPrice: true,
        rating: 4.9,
        mainImageUrl: "/images/prod-generator.svg",
        galleryImages: [{ url: "/images/prod-generator.svg" }],
        specifications: [
          { key: "Noise Level", value: "75 dBA @ 7m" },
          { key: "Cooling System", value: "50°C Tropicalized Radiator" },
        ],
        warrantyPeriod: "24 Months",
        availability: "pre_order",
        isFeatured: false,
        isActive: true,
        displayOrder: 11,
      },
      {
        name: "Elevator Automatic Rescue Device (ARD) 15kW",
        slug: "elevator-automatic-rescue-device-ard-15kw",
        category: catMap.get("electrical-equipment"),
        brand: "Lions Industrial",
        modelName: "LE-ARD-15K",
        capacity: "Up to 15 kW Traction Motor",
        dimensions: "520 x 420 x 220 mm",
        powerRequirements: "48V/60V Deep-Cycle Battery Bank -> 380V 3-Phase",
        material: "Wall-Mount Powder-Coated Steel Cabinet",
        shortDescription:
          "Instant power-failure elevator rescue unit that brings passengers safely to the nearest landing and opens doors.",
        fullDescriptionHtml:
          "<p>Essential safety accessory for all passenger and hospital lifts. Automatically detects grid outage within milliseconds and completes safe landing rescue.</p>",
        regularPrice: 78000,
        discountedPrice: 69500,
        currency: "BDT",
        isNegotiable: false,
        contactForPrice: false,
        rating: 4.8,
        mainImageUrl: "/images/prod-equipment.svg",
        galleryImages: [{ url: "/images/prod-equipment.svg" }],
        specifications: [
          { key: "Switchover Time", value: "< 1.5 Seconds" },
          { key: "Compatibility", value: "All VVVF Geared & Gearless Controllers" },
        ],
        warrantyPeriod: "18 Months Electronics Warranty",
        availability: "in_stock",
        isFeatured: true,
        isActive: true,
        displayOrder: 12,
      },
    ]);
  }

  // 12. Blogs
  if ((await Blog.countDocuments()) === 0) {
    await Blog.insertMany([
      {
        title: "MRL vs. Geared Traction Elevators: Choosing the Right Lift for Your Building",
        slug: "mrl-vs-geared-traction-elevators-guide",
        featuredImageUrl: "/images/banner-elevator.svg",
        shortDescription:
          "A practical engineering comparison of Machine-Room-Less (MRL) permanent magnet elevators versus traditional geared traction systems.",
        contentHtml:
          "<h2>Understanding Vertical Mobility Architectures</h2><p>Selecting an elevator system early in architectural planning impacts headroom, structural load, and long-term electricity bills.</p><h3>Why MRL Gearless Lifts Lead Modern Towers</h3><ul><li><strong>Space Savings:</strong> Eliminates the rooftop machine room, simplifying structural design.</li><li><strong>Energy Efficiency:</strong> Permanent magnet synchronous motors reduce power draw by up to 35%.</li><li><strong>Ride Comfort:</strong> Closed-loop VVVF control guarantees millimeter-level floor alignment.</li></ul><p>Contact Lions Elevator and Power Generation Limited for complimentary shaft drawing verification before concrete casting.</p>",
        category: "Elevator Engineering",
        author: "Engr. Mahmudul Hasan",
        seoTitle: "MRL vs Geared Elevators Guide | Lions EPGL",
        seoDescription:
          "Compare Machine-Room-Less and geared traction elevators for residential and commercial buildings.",
        status: "published",
        publishedAt: new Date("2026-10-15T09:00:00Z"),
      },
      {
        title: "How Commercial Net-Metered Solar Cuts Factory Daytime Power Costs",
        slug: "commercial-net-metered-solar-factory-power-costs",
        featuredImageUrl: "/images/banner-solar.svg",
        shortDescription:
          "Learn how industrial rooftops paired with bidirectional solar net meters turn unused concrete space into a 4-year payback asset.",
        contentHtml:
          "<h2>Turning Factory Roofs into Power Plants</h2><p>Industrial electricity tariffs continue to rise while daytime solar irradiance peaks right alongside factory operating hours.</p><h3>Key Components of a Compliant Net-Metered System</h3><ol><li>Tier-1 monocrystalline or bifacial PV modules</li><li>Multi-MPPT string inverters with grid-sync protection</li><li>Utility-approved bidirectional 3-phase smart solar net meter</li></ol><p>Our Solar EPC engineers handle full load audit, structural mounting design, and utility net-metering approvals.</p>",
        category: "Solar Energy",
        author: "Engr. Farhana Rahman",
        seoTitle: "Commercial Net-Metered Solar ROI | Lions EPGL",
        seoDescription:
          "How industrial rooftop solar systems and net metering cut daytime electricity bills.",
        status: "published",
        publishedAt: new Date("2026-10-28T10:30:00Z"),
      },
      {
        title: "Preventive Maintenance Checklist for 11kV Substations & Diesel Generators",
        slug: "preventive-maintenance-checklist-11kv-substations-generators",
        featuredImageUrl: "/images/banner-power.svg",
        shortDescription:
          "Protect your facility from costly unplanned blackouts with quarterly transformer oil testing, PFI tuning, and generator load-bank checks.",
        contentHtml:
          "<h2>Why Reactive Power &amp; Insulation Failures Happen</h2><p>Most industrial electrical outages stem from neglected switchgear contacts, moisture in transformer oil, or dead starter batteries on standby generators.</p><h3>Essential Quarterly Checks</h3><ul><li>Transformer Dielectric Strength (BDV) &amp; Silica Gel inspection</li><li>VCB contact resistance &amp; protection relay trip verification</li><li>PFI capacitor bank stage testing to avoid utility penalties</li><li>Generator battery health, coolant, and ATS transfer timing test</li></ul>",
        category: "Power & Substations",
        author: "Engr. Rafiqul Alam",
        seoTitle: "11kV Substation Maintenance Checklist | Lions EPGL",
        seoDescription:
          "Essential preventive maintenance guide for industrial substations and diesel generators.",
        status: "published",
        publishedAt: new Date("2026-11-10T08:00:00Z"),
      },
      {
        title: "Draft: Upcoming 2027 HVLS Cooling Efficiency Study",
        slug: "upcoming-2027-hvls-cooling-efficiency-study",
        featuredImageUrl: "/images/prod-fan-hvls.svg",
        shortDescription:
          "Internal engineering draft evaluating warehouse thermal comfort gains with PMSM HVLS ceiling fans.",
        contentHtml:
          "<p>Draft research notes on warehouse airflow distribution.</p>",
        category: "Industrial Ventilation",
        author: "Engr. Tariqul Islam",
        status: "draft",
      },
    ]);
  }

  // 13. Sample Inquiries
  if ((await ContactInquiry.countDocuments()) === 0) {
    await ContactInquiry.insertMany([
      {
        fullName: "Kamrul Hasan",
        email: "kamrul@zenithbuilders.example",
        phone: "+880 1819-223344",
        subject: "Quotation for 2x 10-Passenger Lifts",
        message:
          "We are constructing a 12-story residential tower in Bashundhara and need shaft specs and pricing for two MRL passenger lifts.",
        productOrService: "Lions VVVF MRL 8-Passenger Elevator",
        status: "unread",
      },
      {
        fullName: "Nabil Ahmed",
        email: "nabil@greenmills.example",
        phone: "+880 1712-445566",
        subject: "150 kWp Rooftop Solar Survey",
        message:
          "Please schedule an engineering site inspection for our Savar textile shed roof.",
        productOrService: "LONGi Hi-MO 6 580W Bifacial Solar Panel",
        status: "pending",
      },
    ]);
  }

  // 14. Sample FAQs
  if ((await Faq.countDocuments()) === 0) {
    await Faq.insertMany([
      {
        question: "What types of elevators does Lions EPGL supply and install?",
        answer:
          "We supply, install, and maintain passenger elevators (MRL and MR), cargo/freight lifts, hospital bed lifts, panoramic glass lifts, and capsule elevators tailored to residential, commercial, and industrial buildings.",
        category: "Elevators",
        displayOrder: 1,
        isActive: true,
      },
      {
        question: "Do you provide 24/7 emergency breakdown and maintenance support?",
        answer:
          "Yes. Our dedicated engineering support team operates 24/7 for emergency elevator rescue, troubleshooting, and Annual Maintenance Contracts (AMC) across Bangladesh.",
        category: "Support",
        displayOrder: 2,
        isActive: true,
      },
      {
        question: "How long does it take to install a rooftop solar power system?",
        answer:
          "Depending on capacity, a commercial or industrial rooftop solar plant (30 kWp to 500+ kWp) typically takes 2 to 6 weeks from engineering site survey and net-metering approval to commissioning.",
        category: "Solar",
        displayOrder: 3,
        isActive: true,
      },
      {
        question: "What warranty is included with generators and substations?",
        answer:
          "All diesel generators, electrical substations, and solar inverters come with manufacturer-backed warranties ranging from 1 to 10 years depending on the equipment, along with full commissioning and spare-parts support.",
        category: "General",
        displayOrder: 4,
        isActive: true,
      },
    ]);
  }
}
