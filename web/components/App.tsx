import {
  AppType,
  Provider as GadgetProvider,
  useGadget,
} from "@gadgetinc/react-shopify-app-bridge";
import { NavMenu } from "@shopify/app-bridge-react";
import { Box, Card, Page, Spinner, Text } from "@shopify/polaris";
import { useEffect } from "react";
import {
  Link,
  Outlet,
  Route,
  RouterProvider,
  createBrowserRouter,
  createRoutesFromElements,
  useLocation,
  useNavigate,
} from "react-router";
import { api } from "../api";
import { IndexPage } from "../routes/index";
import "./App.css";

function Error404() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const appURL = process.env.GADGET_PUBLIC_SHOPIFY_APP_URL;

    if (appURL && location.pathname === new URL(appURL).pathname) {
      navigate("/", { replace: true });
    }
  }, [location.pathname]);

  return <div>404 not found</div>;
}

function App() {
  const router = createBrowserRouter(
    createRoutesFromElements(
      <Route path="/" element={<Layout />}>
        <Route index element={<IndexPage />} />
        <Route path="*" element={<Error404 />} />
      </Route>
    )
  );

  return (
    <>
      <RouterProvider router={router} />
    </>
  );
}

function Layout() {
  return (
    <GadgetProvider
      type={AppType.Embedded}
      shopifyApiKey={window.gadgetConfig.apiKeys.shopify}
      api={api}
    >
      <AuthenticatedApp />
    </GadgetProvider>
  );
}

function AuthenticatedApp() {
  // we use `isAuthenticated` to render pages once the OAuth flow is complete!
  const { isAuthenticated, loading } = useGadget();

  // Handle iframe permissions for camera access
  useEffect(() => {
    const handleIframePermissions = () => {
      // Check if running in an iframe
      const isInIframe = window !== window.parent;
      
      if (isInIframe) {
        console.log('App is running in an iframe, attempting to enable camera permissions');
        
        try {
          // Try to get the current iframe element from the parent document
          const iframe = window.parent.document.querySelector('iframe[src*="' + window.location.hostname + '"]');
          
          if (iframe) {
            console.log('Found iframe element, attempting to add camera permissions');
            
            // Get current allow attribute or create new one
            const currentAllow = iframe.getAttribute('allow') || '';
            const cameraPermissions = 'camera; microphone; camera *; microphone *';
            
            // Add camera permissions if not already present
            if (!currentAllow.includes('camera')) {
              const newAllow = currentAllow ? `${currentAllow}; ${cameraPermissions}` : cameraPermissions;
              iframe.setAttribute('allow', newAllow);
              console.log('Successfully added camera permissions to iframe:', newAllow);
            } else {
              console.log('Camera permissions already present in iframe');
            }
          } else {
            console.log('Could not find iframe element in parent document');
          }
        } catch (error) {
          console.warn('Failed to modify iframe permissions directly:', error);
        }
        
        // Try to communicate with parent frame via postMessage
        try {
          const permissionRequest = {
            type: 'GADGET_REQUEST_IFRAME_PERMISSIONS',
            permissions: ['camera', 'microphone'],
            origin: window.location.origin
          };
          
          console.log('Sending permission request to parent frame:', permissionRequest);
          window.parent.postMessage(permissionRequest, '*');
        } catch (error) {
          console.warn('Failed to send postMessage to parent frame:', error);
        }
        
        // Fallback: Try to modify the current frame's document if accessible
        try {
          const metaTag = document.createElement('meta');
          metaTag.httpEquiv = 'Permissions-Policy';
          metaTag.content = 'camera=*, microphone=*';
          document.head.appendChild(metaTag);
          console.log('Added Permissions-Policy meta tag as fallback');
        } catch (error) {
          console.warn('Failed to add Permissions-Policy meta tag:', error);
        }
        
        // Listen for responses from parent frame
        const handleMessage = (event) => {
          if (event.data && event.data.type === 'GADGET_IFRAME_PERMISSIONS_RESPONSE') {
            console.log('Received iframe permissions response:', event.data);
            if (event.data.success) {
              console.log('Parent frame successfully updated iframe permissions');
            } else {
              console.warn('Parent frame failed to update iframe permissions:', event.data.error);
            }
          }
        };
        
        window.addEventListener('message', handleMessage);
        
        // Cleanup listener
        return () => {
          window.removeEventListener('message', handleMessage);
        };
      } else {
        console.log('App is not running in an iframe, camera permissions should be available');
      }
    };
    
    // Run immediately and also after a short delay to ensure DOM is ready
    handleIframePermissions();
    const timeoutId = setTimeout(handleIframePermissions, 1000);
    
    return () => {
      clearTimeout(timeoutId);
    };
  }, []);
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100%",
          width: "100%",
        }}
      >
        <Spinner accessibilityLabel="Spinner example" size="large" />
      </div>
    );
  }
  return isAuthenticated ? <EmbeddedApp /> : <UnauthenticatedApp />;
}

function EmbeddedApp() {
  return (
    <>
      <Outlet />
      <NavMenu>
        <Link to="/" rel="home">
          Scanner
        </Link>
      </NavMenu>
    </>
  );
}

function UnauthenticatedApp() {
  return (
    <Page>
      <div style={{ height: "80px" }}>
        <Card padding="500">
          <Text variant="headingLg" as="h1">
            App must be viewed in the Shopify Admin
          </Text>
          <Box paddingBlockStart="200">
            <Text variant="bodyLg" as="p">
              Edit this page:{" "}
              <a
                href={`/edit/${process.env.GADGET_PUBLIC_APP_ENV}/files/web/components/App.tsx`}
              >
                web/components/App.tsx
              </a>
            </Text>
          </Box>
        </Card>
      </div>
    </Page>
  );
}

export default App;
