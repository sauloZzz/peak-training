import { useEffect, useState } from "react";

// Guarda el estado en el dispositivo (localStorage). Sin cuentas ni servidor por ahora.
export function usePersistente<T>(clave: string, inicial: T) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const guardado = localStorage.getItem(clave);
      return guardado ? { ...inicial, ...JSON.parse(guardado) } : inicial;
    } catch {
      return inicial;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Sin almacenamiento disponible (p. ej. vista previa en un marco aislado): se sigue sin guardar.
    }
  }, [clave, valor]);
  return [valor, setValor] as const;
}
