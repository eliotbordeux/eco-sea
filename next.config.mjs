/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Démo : autorise l'ouverture depuis un autre appareil du réseau (téléphone, PC de la salle)
  allowedDevOrigins: ['10.10.40.253', '*.local', '192.168.*.*', '10.*.*.*'],
};
export default nextConfig;
