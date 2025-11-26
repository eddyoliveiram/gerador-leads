import React, { useState } from "react";
import { AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./Dialog";
import { Button } from "./Button";
import styles from "./PricingInfoDialog.module.css";

interface PricingInfoDialogProps {
  className?: string;
}

export const PricingInfoDialog = ({ className }: PricingInfoDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button
        variant="ghost"
        size="md"
        onClick={() => setIsOpen(true)}
        className={`${styles.triggerButton} ${className || ""}`}
        title="Informações sobre custos da API do Google Places"
      >
        <AlertCircle size={20} />
        <span className={styles.buttonText}>Aviso sobre Google Places API</span>
      </Button>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className={styles.dialogContent}>
          <DialogHeader>
            <DialogTitle>Informações sobre Custos da API</DialogTitle>
          </DialogHeader>
          <div className={styles.imageContainer}>
            <img
              src="https://assets.floot.app/2d2fab28-be13-4231-9251-b20bb560ee0c/1b25adcf-db6a-4a81-83e4-3c34f142e7fc.png"
              alt="Google Places API Pricing Information"
              className={styles.image}
            />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};