/**
 * High-Quality Base Templates
 * Pre-built, validated HTML structures that AI customizes
 */

export interface TemplateData {
  businessName: string;
  tagline: string;
  description: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headingFont: string;
  bodyFont: string;
  logoUrl?: string;
  heroImage?: string;
  services: Array<{ title: string; description: string; icon?: string }>;
  features: Array<{ title: string; description: string }>;
  testimonials: Array<{ quote: string; author: string; role?: string; image?: string }>;
  contact: { phone?: string; email?: string; address?: string };
  socialLinks: Record<string, string>;
  products?: Array<{ name: string; description: string; image?: string; price?: string }>;
}

/**
 * Modern Tech Template - Dark theme, neon accents
 */
export function generateTechTemplate(data: TemplateData): string {
  const {
    businessName,
    tagline,
    description,
    primaryColor,
    secondaryColor,
    accentColor,
    headingFont,
    bodyFont,
    logoUrl,
    heroImage,
    services,
    features,
    testimonials,
    contact,
    socialLinks,
    products,
  } = data;

  const logo = logoUrl
    ? `<img src="${logoUrl}" alt="${businessName}" class="h-10 w-auto">`
    : `<span class="text-2xl font-bold text-white">${businessName}</span>`;

  const serviceCards = services.slice(0, 6).map(s => `
        <div class="group p-6 bg-gray-800/50 backdrop-blur border border-gray-700 rounded-2xl hover:border-[${primaryColor}]/50 transition-all duration-300">
          <div class="w-12 h-12 bg-gradient-to-br from-[${primaryColor}] to-[${accentColor}] rounded-xl flex items-center justify-center mb-4">
            <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <h3 class="text-xl font-semibold text-white mb-2">${s.title}</h3>
          <p class="text-gray-400">${s.description}</p>
        </div>`).join('\n');

  const productCards = (products || []).slice(0, 4).map(p => `
        <div class="group relative overflow-hidden rounded-2xl bg-gray-800/50 border border-gray-700 hover:border-[${primaryColor}]/50 transition-all duration-300">
          <div class="aspect-[4/3] overflow-hidden">
            <img src="${p.image || 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=600&q=80'}"
                 alt="${p.name}"
                 class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                 loading="lazy">
          </div>
          <div class="p-6">
            <h3 class="text-lg font-semibold text-white mb-2">${p.name}</h3>
            <p class="text-gray-400 text-sm mb-4">${p.description}</p>
            <a href="#contact" class="inline-flex items-center text-[${primaryColor}] hover:text-[${accentColor}] font-medium transition-colors">
              Learn More
              <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
              </svg>
            </a>
          </div>
        </div>`).join('\n');

  const testimonialCards = testimonials.slice(0, 3).map(t => `
        <div class="p-6 bg-gray-800/50 backdrop-blur border border-gray-700 rounded-2xl">
          <div class="flex gap-1 text-yellow-400 mb-4">
            <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <svg class="w-5 h-5 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
          </div>
          <blockquote class="text-gray-300 mb-4">"${t.quote}"</blockquote>
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-gradient-to-br from-[${primaryColor}] to-[${accentColor}] flex items-center justify-center text-white font-bold">
              ${t.author.charAt(0)}
            </div>
            <div>
              <div class="font-medium text-white">${t.author}</div>
              ${t.role ? `<div class="text-sm text-gray-500">${t.role}</div>` : ''}
            </div>
          </div>
        </div>`).join('\n');

  const socialIcons = Object.entries(socialLinks).map(([platform, url]) => {
    const icons: Record<string, string> = {
      facebook: '<path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"/>',
      twitter: '<path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>',
      instagram: '<rect x="2" y="2" width="20" height="20" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
      linkedin: '<path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
      youtube: '<path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33A2.78 2.78 0 003.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 001.94-2 29 29 0 00.46-5.25 29 29 0 00-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>',
    };
    return `
        <a href="${url}" target="_blank" rel="noopener noreferrer" class="w-10 h-10 flex items-center justify-center rounded-full bg-gray-800 hover:bg-[${primaryColor}] text-gray-400 hover:text-white transition-all duration-300" aria-label="${platform}">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">${icons[platform.toLowerCase()] || ''}</svg>
        </a>`;
  }).join('\n');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="${description}">
  <title>${businessName} - ${tagline}</title>

  <!-- Tailwind CSS -->
  <script src="https://cdn.tailwindcss.com"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            heading: ['${headingFont}', 'sans-serif'],
            body: ['${bodyFont}', 'sans-serif'],
          }
        }
      }
    }
  </script>

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=${headingFont.replace(/ /g, '+')}:wght@400;500;600;700&family=${bodyFont.replace(/ /g, '+')}:wght@400;500&display=swap" rel="stylesheet">

  <style>
    html { scroll-behavior: smooth; }
    body { font-family: '${bodyFont}', sans-serif; }
    h1, h2, h3, h4, h5, h6 { font-family: '${headingFont}', sans-serif; }

    .gradient-text {
      background: linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .glow {
      box-shadow: 0 0 20px ${primaryColor}40, 0 0 40px ${primaryColor}20;
    }

    .glow-hover:hover {
      box-shadow: 0 0 30px ${primaryColor}60, 0 0 60px ${primaryColor}30;
    }
  </style>
</head>
<body class="bg-gray-900 text-gray-100 antialiased">
  <!-- Skip Link -->
  <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-[${primaryColor}] text-white px-4 py-2 rounded-lg z-50">
    Skip to main content
  </a>

  <!-- Header -->
  <header class="fixed top-0 left-0 right-0 z-40 bg-gray-900/80 backdrop-blur-lg border-b border-gray-800">
    <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">
        <a href="/" class="flex items-center">
          ${logo}
        </a>

        <div class="hidden md:flex items-center gap-8">
          <a href="#services" class="text-gray-300 hover:text-white transition-colors">Services</a>
          <a href="#products" class="text-gray-300 hover:text-white transition-colors">Products</a>
          <a href="#about" class="text-gray-300 hover:text-white transition-colors">About</a>
          <a href="#contact" class="text-gray-300 hover:text-white transition-colors">Contact</a>
        </div>

        <div class="flex items-center gap-4">
          <a href="#contact" class="hidden sm:inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-[${primaryColor}] to-[${accentColor}] text-white font-medium rounded-lg hover:opacity-90 transition-opacity glow-hover">
            Get Started
          </a>

          <!-- Mobile Menu Button -->
          <button id="mobile-menu-btn" class="md:hidden p-2 text-gray-400 hover:text-white" aria-label="Open menu">
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
            </svg>
          </button>
        </div>
      </div>
    </nav>

    <!-- Mobile Menu -->
    <div id="mobile-menu" class="hidden md:hidden bg-gray-900 border-t border-gray-800">
      <div class="px-4 py-4 space-y-2">
        <a href="#services" class="block py-2 text-gray-300 hover:text-white">Services</a>
        <a href="#products" class="block py-2 text-gray-300 hover:text-white">Products</a>
        <a href="#about" class="block py-2 text-gray-300 hover:text-white">About</a>
        <a href="#contact" class="block py-2 text-gray-300 hover:text-white">Contact</a>
        <a href="#contact" class="block py-2 px-4 bg-gradient-to-r from-[${primaryColor}] to-[${accentColor}] text-white font-medium rounded-lg text-center">Get Started</a>
      </div>
    </div>
  </header>

  <main id="main">
    <!-- Hero Section -->
    <section class="relative min-h-screen flex items-center pt-16 overflow-hidden">
      <!-- Background Effects -->
      <div class="absolute inset-0 bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800"></div>
      <div class="absolute top-1/4 left-1/4 w-96 h-96 bg-[${primaryColor}] rounded-full filter blur-[128px] opacity-20"></div>
      <div class="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[${accentColor}] rounded-full filter blur-[128px] opacity-20"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span class="gradient-text">${tagline}</span>
            </h1>
            <p class="text-xl text-gray-400 mb-8 max-w-lg">
              ${description}
            </p>
            <div class="flex flex-wrap gap-4 mb-6">
              <a href="#products" class="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[${primaryColor}] to-[${accentColor}] text-white font-semibold rounded-lg hover:opacity-90 transition-all glow-hover">
                Explore Products
                <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </a>
              <a href="#about" class="inline-flex items-center px-6 py-3 border border-gray-600 text-white font-semibold rounded-lg hover:border-[${primaryColor}] hover:text-[${primaryColor}] transition-all">
                Learn More
              </a>
            </div>
            <p class="text-sm text-gray-500">✓ Free shipping on orders over $50</p>
          </div>

          <div class="relative">
            <div class="relative rounded-2xl overflow-hidden glow">
              <img src="${heroImage || 'https://images.unsplash.com/photo-1531297484001-80022131f5a1?w=800&q=80'}"
                   alt="${businessName}"
                   class="w-full h-auto rounded-2xl"
                   loading="eager">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Section -->
    <section id="services" class="py-20 bg-gray-900">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-4">What We Offer</h2>
          <p class="text-gray-400 max-w-2xl mx-auto">Discover our range of services designed to meet your needs.</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          ${serviceCards}
        </div>
      </div>
    </section>

    <!-- Products Section -->
    ${products && products.length > 0 ? `
    <section id="products" class="py-20 bg-gray-800/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-4">Featured Products</h2>
          <p class="text-gray-400 max-w-2xl mx-auto">Explore our collection of premium products.</p>
        </div>

        <div class="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          ${productCards}
        </div>
      </div>
    </section>
    ` : ''}

    <!-- About Section -->
    <section id="about" class="py-20 bg-gray-900">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold mb-6">Why Choose ${businessName}?</h2>
            <div class="space-y-6">
              ${features.slice(0, 4).map(f => `
              <div class="flex gap-4">
                <div class="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-[${primaryColor}] to-[${accentColor}] rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                  </svg>
                </div>
                <div>
                  <h3 class="text-lg font-semibold mb-1">${f.title}</h3>
                  <p class="text-gray-400">${f.description}</p>
                </div>
              </div>`).join('\n')}
            </div>
          </div>
          <div class="relative">
            <div class="rounded-2xl overflow-hidden">
              <img src="https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&q=80"
                   alt="About ${businessName}"
                   class="w-full h-auto rounded-2xl"
                   loading="lazy">
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials Section -->
    ${testimonials.length > 0 ? `
    <section class="py-20 bg-gray-800/50">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-3xl sm:text-4xl font-bold mb-4">What Our Customers Say</h2>
          <p class="text-gray-400 max-w-2xl mx-auto">Don't just take our word for it.</p>
        </div>

        <div class="grid md:grid-cols-3 gap-6">
          ${testimonialCards}
        </div>
      </div>
    </section>
    ` : ''}

    <!-- Contact Section -->
    <section id="contact" class="py-20 bg-gray-900">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-12">
          <div>
            <h2 class="text-3xl sm:text-4xl font-bold mb-6">Get In Touch</h2>
            <p class="text-gray-400 mb-8">Have questions? We'd love to hear from you. Send us a message and we'll respond as soon as possible.</p>

            <div class="space-y-4">
              ${contact.email ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Email</div>
                  <a href="mailto:${contact.email}" class="text-white hover:text-[${primaryColor}]">${contact.email}</a>
                </div>
              </div>
              ` : ''}
              ${contact.phone ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Phone</div>
                  <a href="tel:${contact.phone}" class="text-white hover:text-[${primaryColor}]">${contact.phone}</a>
                </div>
              </div>
              ` : ''}
              ${contact.address ? `
              <div class="flex items-center gap-4">
                <div class="w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center">
                  <svg class="w-6 h-6 text-[${primaryColor}]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                  </svg>
                </div>
                <div>
                  <div class="text-sm text-gray-500">Address</div>
                  <span class="text-white">${contact.address}</span>
                </div>
              </div>
              ` : ''}
            </div>
          </div>

          <div class="bg-gray-800/50 backdrop-blur border border-gray-700 rounded-2xl p-8">
            <form class="space-y-6">
              <div>
                <label for="name" class="block text-sm font-medium text-gray-300 mb-2">Name</label>
                <input type="text" id="name" name="name" required
                       class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent"
                       placeholder="Your name">
              </div>
              <div>
                <label for="email" class="block text-sm font-medium text-gray-300 mb-2">Email</label>
                <input type="email" id="email" name="email" required
                       class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent"
                       placeholder="your@email.com">
              </div>
              <div>
                <label for="message" class="block text-sm font-medium text-gray-300 mb-2">Message</label>
                <textarea id="message" name="message" rows="4" required
                          class="w-full px-4 py-3 bg-gray-900 border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[${primaryColor}] focus:border-transparent resize-none"
                          placeholder="Your message..."></textarea>
              </div>
              <button type="submit"
                      class="w-full px-6 py-3 bg-gradient-to-r from-[${primaryColor}] to-[${accentColor}] text-white font-semibold rounded-lg hover:opacity-90 transition-opacity glow-hover">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  </main>

  <!-- Footer -->
  <footer class="bg-gray-950 border-t border-gray-800">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div class="grid md:grid-cols-4 gap-8 mb-8">
        <div class="md:col-span-2">
          ${logo}
          <p class="mt-4 text-gray-400 max-w-md">${description}</p>
        </div>
        <div>
          <h4 class="font-semibold text-white mb-4">Quick Links</h4>
          <ul class="space-y-2">
            <li><a href="#services" class="text-gray-400 hover:text-white transition-colors">Services</a></li>
            <li><a href="#products" class="text-gray-400 hover:text-white transition-colors">Products</a></li>
            <li><a href="#about" class="text-gray-400 hover:text-white transition-colors">About</a></li>
            <li><a href="#contact" class="text-gray-400 hover:text-white transition-colors">Contact</a></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold text-white mb-4">Connect</h4>
          <div class="flex gap-3">
            ${socialIcons}
          </div>
        </div>
      </div>
      <div class="border-t border-gray-800 pt-8 text-center text-gray-500">
        <p>&copy; ${new Date().getFullYear()} ${businessName}. All rights reserved.</p>
      </div>
    </div>
  </footer>

  <script>
    // Mobile menu toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    mobileMenuBtn?.addEventListener('click', () => {
      mobileMenu?.classList.toggle('hidden');
    });

    // Close mobile menu when clicking a link
    mobileMenu?.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
      });
    });

    // Smooth scroll for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    });
  </script>
</body>
</html>`;
}

/**
 * Get template by style preset
 */
export function getTemplateByStyle(style: string): typeof generateTechTemplate {
  // For now, return tech template - can add more later
  return generateTechTemplate;
}
