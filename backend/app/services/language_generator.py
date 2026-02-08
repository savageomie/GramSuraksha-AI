def get_application_prompt_template(language: str) -> str:
    """
    Returns the specific instructions for generating the formal application text
    based on the requested language.
    """
    lang = language.lower()
    
    if "h" in lang: # Hindi
        return """
        Generate the 'application_text' in formal Hindi (Devanagari script).
        Start with 'सेवा में,' (To), followed by 'शाखा प्रबंधक / कृषि अधिकारी' (Branch Manager / Agriculture Officer).
        Subject: 'प्रधान मंत्री फसल बीमा योजना (PMFBY) के तहत फसल नुकसान का दावा।'
        Body: Explain clearly that I am a farmer from [Village], [District]. My [Crop] on [Area] acres was damaged due to [Reason] on [Date].
        Request: Please register my claim and conduct a survey.
        End with 'आपका विश्वासी' (Yours Faithfully).
        """
        
    elif "m" in lang: # Marathi
        return """
        Generate the 'application_text' in formal Marathi (Devanagari script).
        Start with 'प्रति,' (To), followed by 'शाखा व्यवस्थापक / कृषी अधिकारी' (Branch Manager / Agriculture Officer).
        Subject: 'PMFBY अंतर्गत पीक नुकसानीचा दावा दाखल करण्याबाबत.'
        Body: Explain that I am a farmer from [Village], [District]. My [Crop] on [Area] acres replaced due to [Reason] on [Date].
        Request: Please process my claim immediately.
        End with 'आपला विश्वासू' (Yours Faithfully).
        """
        
    else: # Default English
        return """
        Generate the 'application_text' in formal English.
        Start with 'To, The Branch Manager / Agriculture Officer'.
        Subject: 'Claim Intimation under PMFBY for Crop Loss'.
        Body: I am writing to inform you about crop loss...
        End with 'Yours Faithfully'.
        """
