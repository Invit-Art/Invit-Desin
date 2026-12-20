import React, { useEffect, useRef, useState } from "react";

function AnimacionScroll({ className, children }) {
  const ref = useRef(null);
  const [activeClass, setActiveClass] = useState("");
  const activeClassRef = useRef(""); // ref para leer en el observer sin re-crear el effect

  // Mantener la ref sincronizada con el state
  useEffect(() => {
    activeClassRef.current = activeClass;
  }, [activeClass]);

  useEffect(() => {
    if (!ref.current) return;

    const isPreview = window.location.search.includes('preview') || document.querySelector('.modal-fullscreen-isolated');

    let observer;
    let timer;

    const mountDelay = setTimeout(() => {
      if (!ref.current) return;

      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          const { isIntersecting, boundingClientRect } = entry;

          if (isIntersecting) {
            // Solo activar si aún no tiene clase activa
            if (!activeClassRef.current) {
              const animationClass = getAnimationClass(className);
              if (animationClass) {
                timer = setTimeout(() => {
                  if (ref.current) {
                    activeClassRef.current = animationClass;
                    setActiveClass(animationClass);
                  }
                }, 100);
              }
            }
          } else {
            // Sale por abajo → resetear para que vuelva a animar al bajar
            if (boundingClientRect.top > 0) {
              clearTimeout(timer);
              activeClassRef.current = "";
              setActiveClass("");
            }
          }
        },
        {
          threshold: 0.1,
          rootMargin: isPreview ? "200px" : "0px 0px -50px 0px"
        }
      );

      observer.observe(ref.current);
    }, 200);

    return () => {
      clearTimeout(mountDelay);
      clearTimeout(timer);
      if (observer) observer.disconnect();
    };
  // Solo depende de className — NO de activeClass → evita recrear el observer
  }, [className]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={ref} className={`${className} ${activeClass}`}>
      {children}
    </div>
  );
}

function getAnimationClass(className) {
  if (!className) return "";
  const classes = className.split(" ");
  if (classes.includes("show-n-x")) return "active-n-x";
  if (classes.includes("show-p-x")) return "active-p-x";
  if (classes.includes("show-n-y")) return "active-n-y";
  if (classes.includes("show-p-y")) return "active-p-y";
  if (classes.includes("show")) return "active";
  return "";
}

export default AnimacionScroll;
