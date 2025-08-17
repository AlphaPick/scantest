import { useState } from "react";
import {
  Banner,
  BlockStack,
  Box,
  Button,
  Card,
  Layout,
  Page,
  Text,
} from "@shopify/polaris";
import { CameraModal } from "../components/CameraModal";

export const IndexPage = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [isEmbedded, setIsEmbedded] = useState<boolean>(false);

  const detectEmbeddedContext = () => {
    try {
      // Check if we're in an iframe
      const inIframe = window.self !== window.top;
      
      // Check if we're in Shopify's embedded app context
      const isShopifyEmbedded = !!(
        window.parent && 
        window.parent !== window &&
        (
          window.location !== window.parent.location ||
          document.referrer.includes('shopify') ||
          window.location.search.includes('embedded=1') ||
          window.location.search.includes('shop=')
        )
      );

      // Check for Shopify App Bridge context
      const hasShopifyContext = !!(
        (window as any).shopify ||
        document.querySelector('script[src*="shopify"]') ||
        window.location.hostname.includes('shopify')
      );

      return inIframe || isShopifyEmbedded || hasShopifyContext;
    } catch (e) {
      // If we can't access parent due to cross-origin, we're likely embedded
      return true;
    }
  };

  const openScanner = () => {
    const embedded = detectEmbeddedContext();
    setIsEmbedded(embedded);
    setIsModalOpen(true);
  };



  return (
    <Page title="Scanner">
      <Layout>
        <Layout.Section>
          <Card>
            <Box paddingBlock="800" paddingInline="400">
              <BlockStack gap="400" inlineAlign="center">
                <Text variant="headingLg" as="h2" alignment="center">
                  Barcode Scanner
                </Text>
                <Text variant="bodyMd" as="p" alignment="center">
                  Scan product barcodes to quickly add them to your inventory or look up product information.
                </Text>
                {detectEmbeddedContext() && (
                  <Banner
                    status="info"
                    title="Embedded App Notice"
                  >
                    <Text variant="bodyMd" as="p">
                      Camera access may be limited in Shopify's embedded app environment. The scanner modal will handle camera access automatically.
                    </Text>
                  </Banner>
                )}
                <Button 
                  variant="primary" 
                  size="large" 
                  onClick={openScanner}
                >
                  Open Scanner
                </Button>
              </BlockStack>
            </Box>
          </Card>
        </Layout.Section>
      </Layout>
      
      <CameraModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </Page>
  );
};
