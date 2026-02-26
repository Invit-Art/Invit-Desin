import React, { useEffect, useRef, useState } from "react";

function AnimacionScroll({ className, children }) {
  const ref = useRef(null);
  const [activeClass, setActiveClass] = useState("");

  useEffect(() => {
    if (!ref.current) return;
    if (activeClass) return;

    // Detectar si estamos en un contexto de previsualización (modal o iframe)
    // En este caso, queremos que las animaciones sean más rápidas o directas
    const isPreview = window.location.search.includes('preview') || document.querySelector('.modal-fullscreen-isolated');

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting || entry.boundingClientRect.top < window.innerHeight) {
          const animationClass = getAnimationClass(className);
          if (animationClass) {
            setActiveClass(animationClass);
            observer.disconnect();
          }
        }
      },
      {
        threshold: 0,
        rootMargin: isPreview ? "200px" : "0px 0px -50px 0px"
      }
    );

    observer.observe(ref.current);

    const timer = setTimeout(() => {
      if (!activeClass && ref.current) {
        setActiveClass(getAnimationClass(className));
      }
    }, isPreview ? 100 : 1000);

    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [className, activeClass]);

  return (
    <div ref={ref} className={`${className} ${activeClass}`}>
      {children}
    </div>
  );
}

// 🔥 Función para asignar las clases de animación específicas
function getAnimationClass(className) {
  if (!className) return "";
  if (className.includes("show-n-x")) return "active-n-x";
  if (className.includes("show-p-x")) return "active-p-x";
  if (className.includes("show-n-y")) return "active-n-y";
  if (className.includes("show-p-y")) return "active-p-y";
  if (className.includes("show")) return "active";
  return "";
}

export default AnimacionScroll;
