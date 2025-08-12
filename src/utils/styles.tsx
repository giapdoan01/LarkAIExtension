export const styles = {
container: {
  maxWidth: '1200px',
  margin: '0 auto',
  padding: '20px',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif'
},

header: {
  fontSize: '28px',
  fontWeight: '700' as const,
  marginBottom: '30px',
  textAlign: 'center' as const,
  color: '#1f2937',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: '8px'
},

logo: {
  backgroundColor: '#ff7700ff',
  color: 'white',
  padding: '8px 12px',
  borderRadius: '8px',
  fontSize: '24px',
  fontWeight: '800' as const
},

contentWrapper: {
  marginTop: '30px'
},

tabContent: {
  backgroundColor: 'white',
  borderRadius: '12px',
  border: '1px solid #e2e8f0',
  minHeight: '500px'
},

chatContainer: {
  padding: '20px'
}
} as const