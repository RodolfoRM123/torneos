import ContainerImageFlip from './ContainerImageFlipProps';
import { motion } from "framer-motion";
export default function BannerPublicidad() {
  return (
  <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="w-full flex justify-center  h-[260px]"
    >
      <ContainerImageFlip />
    </motion.div>
  );
}
