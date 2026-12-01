import React, { useState, useEffect } from 'react';
import { ChevronDown, Mail, Phone, MapPin, Download, Github, Linkedin, ExternalLink } from 'lucide-react';
import { SiWhatsapp } from 'react-icons/si';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import NightSkyBackground from './NightSkyBackground';
import PassionCard from './passion/PassionCard';

const HeroSection = () => {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const scrollToAbout = () => {
    document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
  };

  const downloadCV = () => {
    const link = document.createElement('a');
    link.href = '/cv/CV_Jean_elson_data_ia.pdf';
    link.download = 'CV_Jean_elson_data_ia.pdf';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#050a10]">
      <NightSkyBackground />

      <div className="relative z-10 w-full min-w-0 max-w-7xl mx-auto px-6 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Colonne gauche : Photo + Titre animé */}
          <div className={`min-w-0 transform transition-all duration-1000 ${
            isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'
          }`}>
            {/* Photo à gauche avec bordure animée verte */}
            <motion.div 
              className="mb-8 flex justify-center lg:justify-start"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                duration: 1, 
                type: "spring",
                stiffness: 100,
                damping: 15
              }}
            >
              <div className="relative group">
                {/* Image moderne circulaire avec bordure theme */}
                <div data-sky-cover className="relative w-72 h-72 rounded-full overflow-hidden shadow-2xl themed-border border-2">
                  <img
                    src="/photo/logo.png"
                    alt="Profile"
                    onError={(e) => { (e.currentTarget as HTMLImageElement).src = '/photo/photo-pholio.png'; }}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Texte sous l'image (séparé de l'image) */}
                <motion.div
                  data-sky-quiet
                  className="mt-6 text-center lg:text-left"
                  initial={{ y: 10, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ duration: 0.8, delay: 0.25 }}
                >
                  <div className="text-lg md:text-xl font-bold text-white">{t('hero.name')}</div>
                  <div className="text-sm md:text-base text-[#10B981] font-semibold">{t('hero.subtitle')}</div>
                  <div className="text-xs md:text-sm text-gray-300 mt-2 max-w-lg">{t('hero.description')}</div>
                </motion.div>
              </div>
            </motion.div>
            
            {/* On retire les titres superflus précédents (déjà affichés sous l'image) */}

            {/* Contact Info compact */}
            <motion.div 
              className="flex flex-wrap gap-3 mb-8"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              {[
                { icon: <Mail className="w-4 h-4" />, text: "jelsonmahafaly@gmail.com", href: "mailto:jelsonmahafaly@gmail.com", external: false },
                { icon: <Phone className="w-4 h-4" />, text: "+261 34 72 166 56", href: "tel:+261347216656", external: false },
                { icon: <SiWhatsapp width={16} height={16} aria-hidden />, text: "WhatsApp", href: "https://web.whatsapp.com/send?phone=261347216656", external: true },
                { icon: <MapPin className="w-4 h-4" />, text: "Antananarivo", href: "#", external: false }
              ].map((item, index) => (
                <motion.a
                  key={index}
                  data-sky-cover
                  href={item.href}
                  {...(item.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  className="glass rounded-lg px-3 py-2 flex items-center gap-2 text-xs text-gray-300 hover:text-[#10B981] hover-lift group transition-all duration-300"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-[#10B981] group-hover:scale-110 transition-transform">
                    {item.icon}
                  </span>
                  {item.text}
                </motion.a>
              ))}
            </motion.div>

            {/* Boutons avec micro-rebond */}
            <motion.div 
              className="flex flex-col sm:flex-row gap-4"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <motion.div data-sky-cover whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={downloadCV}
                  size="lg" 
                  className="glass-strong text-base px-6 py-3 bg-[#10B981] hover:bg-[#059669] text-white border-0 shadow-2xl btn-micro-bounce"
                >
                  <Download className="mr-2 h-4 w-4" />
                  {t('hero.downloadCV')}
                </Button>
              </motion.div>
              
              <motion.div data-sky-cover whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  onClick={scrollToAbout}
                  variant="outline" 
                  size="lg" 
                  className="glass text-base px-6 py-3 border-[#10B981]/50 text-[#10B981] hover:bg-[#10B981]/10 hover:border-[#10B981] shadow-lg btn-micro-bounce"
                >
                  <ExternalLink className="mr-2 h-4 w-4" />
                  {t('hero.viewProjects')}
                </Button>
              </motion.div>
            </motion.div>
          </div>

          {/* Colonne droite : Passion pour attirer le visiteur */}
          <motion.div 
            className="min-w-0 space-y-6"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            {/* Carte principale passion */}
            <PassionCard />

            {/* Social Links */}
            <div className="flex justify-center gap-4">
              {[
                { icon: <Github className="w-5 h-5" />, href: "https://github.com/Jeanelsonmahafaly" },
                { icon: <Linkedin className="w-5 h-5" />, href: "https://www.linkedin.com/in/jean-elson-razafimahafaly" }
              ].map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  className="glass-strong rounded-full p-3 bg-[#111827] text-[#10B981] hover-glow group btn-micro-bounce"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                >
                  <span className="group-hover:scale-110 transition-transform duration-300 block">
                    {social.icon}
                  </span>
                </motion.a>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div 
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="glass-strong rounded-full p-3 cursor-pointer hover-glow group" onClick={scrollToAbout}>
            <ChevronDown className="h-6 w-6 text-[#10B981] group-hover:scale-110 transition-transform" />
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default HeroSection;
