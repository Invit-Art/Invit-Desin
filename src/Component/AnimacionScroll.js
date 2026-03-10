import React, { useEffect, useRef, useState } from "react";

function AnimacionScroll({ className, children }) {
  const ref = useRef(null);
  const [activeClass, setActiveClass] = useState("");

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
            // Si el elemento entra en pantalla y NO está activo aún
            if (!activeClass) {
              const animationClass = getAnimationClass(className);
              if (animationClass) {
                // Solo activamos si viene desde abajo o si el scroll es hacia abajo
                // Usualmente, si boundingClientRect.top está cerca del final de la ventana, es entrada desde abajo.
                // Sin embargo, para simplificar lo que pide el usuario:
                // "animación solo cuando se hace scroll hacia abajo"
                timer = setTimeout(() => {
                  if (ref.current) setActiveClass(animationClass);
                }, 100);
              }
            }
          } else {
            // El elemento SALE de pantalla
            // Si sale por ABAJO (boundingClientRect.top > window.innerHeight), reseteamos.
            // Esto cumple con: "al hacer scroll hacia arriba y desaparezca la seccion por abajo, quiero que vuelva a hacer la animacion"
            if (boundingClientRect.top > 0) {
              setActiveClass("");
            }
            // Si sale por ARRIBA (boundingClientRect.top < 0), lo dejamos activo para que cuando bajemos
            // de nuevo (scroll hacia abajo), ya esté fijo como pidió el usuario.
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
  }, [className, activeClass]); // Agregado activeClass para que el observer re-evalue con el estado actual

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
