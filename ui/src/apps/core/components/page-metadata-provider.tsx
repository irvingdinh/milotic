import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useLocation } from "react-router";

export type PageBreadcrumbItem = {
  label: string;
  href?: string;
};

type PageMetadataState = {
  title: string | null;
  breadcrumbItems: PageBreadcrumbItem[];
  setTitle: (title: string | null) => void;
  setBreadcrumbItems: (items: PageBreadcrumbItem[]) => void;
};

const initialState: PageMetadataState = {
  title: null,
  breadcrumbItems: [],
  setTitle: () => null,
  setBreadcrumbItems: () => null,
};

const PageMetadataContext = createContext<PageMetadataState>(initialState);

const DEFAULT_TITLE = "irv.sh — Irving Dinh";
const TITLE_SUFFIX = " — irv.sh";

export function PageMetadataProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [title, setTitle] = useState<string | null>(null);
  const [breadcrumbItems, setBreadcrumbItems] = useState<PageBreadcrumbItem[]>(
    [],
  );
  const location = useLocation();
  const [prevPathname, setPrevPathname] = useState(location.pathname);

  if (location.pathname !== prevPathname) {
    setPrevPathname(location.pathname);
    setTitle(null);
    setBreadcrumbItems([]);
  }

  useEffect(() => {
    document.title = title ? `${title}${TITLE_SUFFIX}` : DEFAULT_TITLE;
  }, [title]);

  const value: PageMetadataState = {
    title,
    breadcrumbItems,
    setTitle: useCallback((t: string | null) => setTitle(t), []),
    setBreadcrumbItems: useCallback(
      (items: PageBreadcrumbItem[]) => setBreadcrumbItems(items),
      [],
    ),
  };

  return (
    <PageMetadataContext.Provider value={value}>
      {children}
    </PageMetadataContext.Provider>
  );
}

export const usePageMetadata = () => {
  const context = useContext(PageMetadataContext);

  if (context === undefined)
    throw new Error(
      "usePageMetadata must be used within a PageMetadataProvider",
    );

  return context;
};

/**
 * Sets the document title for the current page. Resets automatically on navigation.
 * @param title - The page-specific title (e.g., "Profile"). Rendered as "Profile — irv.sh".
 */
export const usePageTitle = (title: string) => {
  const { setTitle } = usePageMetadata();

  useEffect(() => {
    setTitle(title);
    return () => setTitle(null);
  }, [title, setTitle]);
};

/**
 * Sets the breadcrumb items for the current page. Resets automatically on navigation.
 * For stable references, define the items array outside the component or use useMemo.
 */
export const usePageBreadcrumb = (items: PageBreadcrumbItem[]) => {
  const { setBreadcrumbItems } = usePageMetadata();

  useEffect(() => {
    setBreadcrumbItems(items);
    return () => setBreadcrumbItems([]);
  }, [items, setBreadcrumbItems]);
};
