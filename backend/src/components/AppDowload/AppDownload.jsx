import React from 'react'
import './AppDownload.css'
import { assets } from '../../assets/assets'

const AppDownload = () => {
    return (
        <div className='app-download' id='app-download'>
            <p>For Better Experience Download <br />Tomato App</p>
            <div className="app-download-platforms">
                {/* We use conditional rendering check to prevent white screen if assets are missing */}
                {assets.play_store && <img src={assets.play_store} alt="Play Store" />}
                {assets.app_store && <img src={assets.app_store} alt="App Store" />}
            </div>
        </div>
    )
}

export default AppDownload