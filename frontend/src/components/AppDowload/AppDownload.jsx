import React from 'react'
import './AppDownload.css'
import { useLang } from '../../i18n/LanguageContext'
import { assets } from '../../assets/assets'

const AppDownload = () => {
    const { t } = useLang()
    return (
        <div className='app-download' id='app-download'>
            <p>{t('appText')}</p>
            <div className="app-download-platforms">
                {/* We use conditional rendering check to prevent white screen if assets are missing */}
                {assets.play_store && <img src={assets.play_store} alt="Play Store" />}
                {assets.app_store && <img src={assets.app_store} alt="App Store" />}
            </div>
        </div>
    )
}

export default AppDownload