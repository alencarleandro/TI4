package application.dev.config;

import com.mercadopago.MercadoPagoConfig;
import jakarta.annotation.PostConstruct;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MercadoPagoConfiguracao {

    @PostConstruct
    public void init(){
        MercadoPagoConfig.setAccessToken("APP_USR-5514319760686314-111023-1bc14b338cb068e984e6d6b622561696-307508238");
    }
}


