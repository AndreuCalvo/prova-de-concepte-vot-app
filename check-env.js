// Quick script to check if .env file exists and has required variables
import { readFileSync } from 'fs'
import { existsSync } from 'fs'

const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_DATABASE_URL',
  'VITE_USE_FIREBASE_EMULATORS',
]

console.log('🔍 Checking .env file...\n')

if (!existsSync('.env')) {
  console.error('❌ .env file NOT FOUND!')
  console.error('\n📝 Please create a .env file in the project root with:')
  console.error('   VITE_FIREBASE_API_KEY=your-api-key')
  console.error('   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com')
  console.error('   VITE_FIREBASE_PROJECT_ID=your-project-id')
  console.error('   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com')
  console.error('   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id')
  console.error('   VITE_FIREBASE_APP_ID=your-app-id')
  console.error('   VITE_FIREBASE_DATABASE_URL=https://your-project-id-default-rtdb.firebaseio.com')
  console.error('   VITE_USE_FIREBASE_EMULATORS=false')
  console.error('\nSee FIREBASE_SETUP.md for detailed instructions.')
  process.exit(1)
}

console.log('✅ .env file exists\n')

try {
  const envContent = readFileSync('.env', 'utf-8')
  const envVars = {}
  
  envContent.split('\n').forEach(line => {
    const trimmed = line.trim()
    if (trimmed && !trimmed.startsWith('#')) {
      const [key, ...valueParts] = trimmed.split('=')
      if (key && valueParts.length > 0) {
        envVars[key.trim()] = valueParts.join('=').trim()
      }
    }
  })

  console.log('📋 Checking required variables:\n')
  
  let allPresent = true
  requiredVars.forEach(varName => {
    const value = envVars[varName]
    if (!value || value.includes('your-') || value === '') {
      console.error(`❌ ${varName}: MISSING or not configured`)
      allPresent = false
    } else {
      // Mask sensitive values
      const displayValue = varName.includes('API_KEY') 
        ? `${value.substring(0, 10)}...` 
        : value
      console.log(`✅ ${varName}: ${displayValue}`)
    }
  })

  if (!allPresent) {
    console.error('\n❌ Some required variables are missing or not configured!')
    console.error('Please update your .env file with actual Firebase values.')
    process.exit(1)
  }

  console.log('\n✅ All required environment variables are present!')
  console.log('\n💡 Remember to restart your dev server after updating .env:')
  console.log('   npm run dev')
  
} catch (error) {
  console.error('❌ Error reading .env file:', error.message)
  process.exit(1)
}


