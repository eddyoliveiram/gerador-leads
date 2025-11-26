import React from "react";
import {
  MapPin,
  Phone,
  Search,
  AlertCircle,
  Info,
  Globe,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { Badge } from "./Badge";
import { Skeleton } from "./Skeleton";
import { Button } from "./Button";
import { ProfessionalResult } from "../endpoints/professionals/search_POST.schema";
import { formatWhatsAppLink } from "../helpers/formatWhatsAppLink";
import styles from "./ProfessionalsSearchResults.module.css";

// Extended interface to include website if it's missing in the original schema
// We use Partial to be safe, though prompt says it comes from API.
type ExtendedProfessionalResult = ProfessionalResult & {
  website?: string;
};

interface ProfessionalsSearchResultsProps {
  results: ExtendedProfessionalResult[];
  isLoading: boolean;
  error: unknown;
  hasSearched: boolean;
  page: number;
  hasNextPage: boolean;
  onNextPage: () => void;
  onPrevPage: () => void;
  defaultMessage?: string;
}

export const ProfessionalsSearchResults = ({
  results,
  isLoading,
  error,
  hasSearched,
  page,
  hasNextPage,
  onNextPage,
  onPrevPage,
  defaultMessage,
}: ProfessionalsSearchResultsProps) => {
  if (error) {
    return (
      <div className={styles.errorState}>
        <AlertCircle size={48} />
        <h3>Ocorreu um erro na busca</h3>
        <p>
          Não foi possível carregar os resultados. Verifique se sua API Key é
          válida e tente novamente.
        </p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={styles.resultsGrid}>
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className={styles.cardSkeleton}>
            <Skeleton style={{ height: "24px", width: "70%" }} />
            <Skeleton
              style={{ height: "16px", width: "90%", marginTop: "12px" }}
            />
            <Skeleton
              style={{ height: "16px", width: "50%", marginTop: "8px" }}
            />
          </div>
        ))}
      </div>
    );
  }

  if (hasSearched && results.length === 0) {
    return (
      <div className={styles.emptyState}>
        <Search size={48} strokeWidth={1} />
        <h3>Nenhum profissional encontrado</h3>
        <p>Tente procurar em outra cidade ou verifique os termos da busca.</p>
      </div>
    );
  }

  if (!hasSearched) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <p className={styles.resultsCount}>
          Mostrando página {page} {results.length > 0 && "de resultados"}
        </p>
      </div>

      <div className={styles.resultsGrid}>
        {results.map((pro, index) => (
          <div key={`${pro.name}-${index}`} className={styles.card}>
            <div className={styles.cardHeader}>
              <h3 className={styles.cardTitle}>{pro.name}</h3>
              <Badge variant="secondary" className={styles.proBadge}>
                Profissional
              </Badge>
            </div>
            <div className={styles.cardBody}>
              <div className={styles.infoRow}>
                <MapPin size={16} className={styles.infoIcon} />
                <span>{pro.address}</span>
              </div>
              {pro.phone && (
                <div className={styles.phoneRow}>
                  <div className={styles.infoRow}>
                    <Phone size={16} className={styles.infoIcon} />
                    <span>{pro.phone}</span>
                  </div>
                  <a
                    href={formatWhatsAppLink(pro.phone, defaultMessage) || ""}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.whatsappButton}
                    title="Abrir WhatsApp"
                  >
                    <MessageCircle size={16} />
                    WhatsApp
                  </a>
                </div>
              )}

              {pro.website ? (
                <div className={styles.infoRow}>
                  <Globe size={16} className={styles.infoIcon} />
                  <a
                    href={pro.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.websiteLink}
                  >
                    Visitar Website
                  </a>
                </div>
              ) : (
                <div className={styles.noWebsiteInfo}>
                  <Info size={14} />
                  <span>
                    Este profissional ainda não possui website cadastrado e poderia se beneficiar de ter um.
                  </span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className={styles.pagination}>
        <Button
          variant="outline"
          onClick={onPrevPage}
          disabled={page <= 1}
          className={styles.pageButton}
        >
          <ChevronLeft size={16} />
          Anterior
        </Button>
        <span className={styles.pageIndicator}>Página {page}</span>
        <Button
          variant="outline"
          onClick={onNextPage}
          disabled={!hasNextPage}
          className={styles.pageButton}
        >
          Próxima
          <ChevronRight size={16} />
        </Button>
      </div>
    </div>
  );
};