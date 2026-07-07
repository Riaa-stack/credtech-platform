import { useEffect, useState } from "react";
import { motion, useScroll, useTransform, useSpring } from "framer-motion";

export function ParallaxBackground() {
  const { scrollY } = useScroll();
  const smoothScrollY = useSpring(scrollY, { damping: 50, stiffness: 400 });

  // Create subtle parallax movements for geometric shapes
  const y1 = useTransform(smoothScrollY, [0, 1000], [0, -150]);
  const y2 = useTransform(smoothScrollY, [0, 1000], [0, -50]);
  const y3 = useTransform(smoothScrollY, [0, 1000], [0, -250]);
  const y4 = useTransform(smoothScrollY, [0, 1000], [0, -100]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-background">
      {/* Soft gradient base */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-background to-background" />
      
      {/* Geometric Floating Elements - Google Colors Theme */}
      <motion.div 
        style={{ y: y1 }}
        className="absolute -right-20 top-[10%] h-[300px] w-[300px] rounded-[100px] rotate-45 border-[40px] border-primary/10 opacity-60 mix-blend-multiply dark:mix-blend-screen"
      />
      <motion.div 
        style={{ y: y2 }}
        className="absolute left-[-10%] top-[40%] h-[400px] w-[400px] rounded-full border-[60px] border-success/10 opacity-50 mix-blend-multiply dark:mix-blend-screen"
      />
      <motion.div 
        style={{ y: y3 }}
        className="absolute right-[20%] top-[70%] h-[150px] w-[150px] rounded-3xl rotate-12 border-[25px] border-destructive/10 opacity-60 mix-blend-multiply dark:mix-blend-screen"
      />
      <motion.div 
        style={{ y: y4 }}
        className="absolute left-[15%] top-[85%] h-[200px] w-[200px] rounded-full border-[30px] border-warning/10 opacity-70 mix-blend-multiply dark:mix-blend-screen"
      />

      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCI+CjxwYXRoIGQ9Ik00MCAwaC0xVjM5SDB2MWg0MFoiIGZpbGw9IiNjdXJyZW50Q29sb3IiIGZpbGwtb3BhY2l0eT0iMC4wMyIvPjwvc3ZnPg==')] opacity-50 [mask-image:linear-gradient(to_bottom,transparent,black_10%,black_90%,transparent)]" />
    </div>
  );
}
