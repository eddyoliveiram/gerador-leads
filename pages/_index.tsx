import React, { useState } from "react";
import { Helmet } from "react-helmet";
import { useProfessionalsSearch } from "../helpers/useProfessionalsSearch";
import { ProfessionalResult } from "../endpoints/professionals/search_POST.schema";
import {
  ProfessionalsSearchForm,
  SearchFormValues,
} from "../components/ProfessionalsSearchForm";
import { ProfessionalsSearchResults } from "../components/ProfessionalsSearchResults";
import { PricingInfoDialog } from "../components/PricingInfoDialog";
import styles from "./_index.module.css";

// Assuming standard page size
const PAGE_SIZE = 20;

export default function IndexPage() {
  const { searchAsync, isLoading, error } = useProfessionalsSearch();

  // State
  const [results, setResults] = useState<ProfessionalResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);
  const [page, setPage] = useState(1);
  const [currentSearchParams, setCurrentSearchParams] =
    useState<SearchFormValues | null>(null);

  // Pagination Logic:
  // We keep a history of tokens where key is the page number that produced the token.
  // tokenHistory[0] = undefined (token for page 1)
  // tokenHistory[1] = next_page_token from page 1 (used to fetch page 2)
  const [tokenHistory, setTokenHistory] = useState<
    Record<number, string | undefined>
  >({});
  // We also track if the current page returned a next token to enable/disable "Next" button
  const [hasNextPage, setHasNextPage] = useState(false);

  const performSearch = async (
    values: SearchFormValues,
    pageNumber: number,
    pageToken?: string,
  ) => {
    try {
      const data = await searchAsync({
        profession: values.profession,
        state: values.state,
        city: values.city,
        googleApiKey: values.googleApiKey,
        page: pageNumber,
        pageSize: PAGE_SIZE,
        pageToken: pageToken,
      });

      setResults(data.results);
      setHasSearched(true);
      setPage(pageNumber);

      // Save the NEXT token for the NEXT page
      // If we are on page 1, we save token for page 2 (index 1 in history logic or just by page number)
      // Let's store: tokenHistory[pageNumber] = data.nextPageToken
      // So if we are on page 1, tokenHistory[1] holds the token to fetch page 2.
      if (data.nextPageToken) {
        setTokenHistory((prev) => ({
          ...prev,
          [pageNumber]: data.nextPageToken,
        }));
        setHasNextPage(true);
      } else {
        setHasNextPage(false);
      }
    } catch (err) {
      console.error("Search failed", err);
      // Don't clear results immediately on error if it was a pagination attempt,
      // but maybe show error toast? For now the component handles error state.
      // If it's a fresh search, we should probably clear results.
      if (pageNumber === 1) {
        setResults([]);
      }
    }
  };

  const handleSearch = async (values: SearchFormValues) => {
    // New search reset
    setTokenHistory({});
    setHasNextPage(false);
    setCurrentSearchParams(values);

    // Fetch page 1
    await performSearch(values, 1, undefined);
  };

  const handleNextPage = () => {
    if (!currentSearchParams || !hasNextPage) return;

    // To go to next page (current page + 1), we need the token stored for current page
    const tokenForNextPage = tokenHistory[page];
    performSearch(currentSearchParams, page + 1, tokenForNextPage);
  };

  const handlePrevPage = () => {
    if (!currentSearchParams || page <= 1) return;

    // To go to previous page (current page - 1), we need the token that was used to fetch it.
    // The token used to fetch page P is stored at P-2?
    // Let's re-verify:
    // Page 1 fetched with undefined.
    // Page 1 returns T1. Stored at tokenHistory[1] = T1.
    // Page 2 fetched with T1.
    // Page 2 returns T2. Stored at tokenHistory[2] = T2.
    //
    // If we are at Page 2 and want to go to Page 1:
    // We need token for Page 1 -> undefined.
    //
    // If we are at Page 3 and want to go to Page 2:
    // We need token for Page 2 -> T1.
    // T1 is stored at tokenHistory[1].
    //
    // So to go to targetPage, we need tokenHistory[targetPage - 1].
    // Special case: if targetPage is 1, token is undefined.

    const targetPage = page - 1;
    const token = targetPage === 1 ? undefined : tokenHistory[targetPage - 1];

    performSearch(currentSearchParams, targetPage, token);
  };

  return (
    <div className={styles.container}>
      <Helmet>
        <title>Buscador de Profissionais</title>
        <meta
          name="description"
          content="Encontre profissionais qualificados na sua cidade de forma rápida e fácil."
        />
      </Helmet>

      <header className={styles.headerContainer}>
        <div className={styles.headerLeft}>
          <h1 className={styles.title}>Buscador de Profissionais</h1>
          <p className={styles.subtitle}>
            Encontre potenciais Leads na sua região.
          </p>
          <div className={styles.warningButtonContainer}>
            <PricingInfoDialog />
          </div>
        </div>
        <div className={styles.pixSection}>
          <p className={styles.pixText}>
            Se você conseguiu efetivar alguma venda com a ajuda deste buscador, ajude o DEV com qualquer valor em PIX
          </p>
          <img
            src="https://assets.floot.app/2d2fab28-be13-4231-9251-b20bb560ee0c/d1bba8a9-ea64-4e0c-ad3b-7f78732c12aa.png"
            alt="QR Code PIX"
            className={styles.pixQrCode}
          />
        </div>
      </header>

      <section className={styles.searchSection}>
        <ProfessionalsSearchForm
          onSearch={handleSearch}
          isLoading={isLoading}
        />
      </section>

      <section className={styles.resultsSection}>
        <ProfessionalsSearchResults
          results={results}
          isLoading={isLoading}
          error={error}
          hasSearched={hasSearched}
          page={page}
          hasNextPage={hasNextPage}
          onNextPage={handleNextPage}
          onPrevPage={handlePrevPage}
          defaultMessage={currentSearchParams?.defaultMessage}
        />
      </section>
    </div>
  );
}