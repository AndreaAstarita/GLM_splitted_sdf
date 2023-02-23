/**
 * @NApiVersion 2.x
 * @NScriptType UserEventScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/http', 'N/https', 'N/log', 'N/record','N/runtime','N/url'],
/**
 * @param {currentRecord} currentRecord
 * @param {http} http
 * @param {https} https
 * @param {log} log
 * @param {record} record
 */
function(currentRecord, http, https, log, record, runtime,urlMod) {
   
    /**
     * Function definition to be triggered before record is loaded.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.newRecord - New record
     * @param {string} scriptContext.type - Trigger type
     * @param {Form} scriptContext.form - Current form
     * @Since 2015.2
     */
    function beforeLoad(scriptContext) {

    }

    /**
     * Function definition to be triggered before record is loaded.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.newRecord - New record
     * @param {Record} scriptContext.oldRecord - Old record
     * @param {string} scriptContext.type - Trigger type
     * @Since 2015.2
     */
    function beforeSubmit(scriptContext) {

    }

    /**
     * Function definition to be triggered before record is loaded.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.newRecord - New record
     * @param {Record} scriptContext.oldRecord - Old record
     * @param {string} scriptContext.type - Trigger type
     * @Since 2015.2
     */
    function afterSubmit(scriptContext) {

    }

    function buttonCallSuitelet(scriptContext){
    	var suiteletURL = 'https://7388971-sb1.app.netsuite.com/app/site/hosting/scriptlet.nl?script=1394&deploy=1';
    	var url= suiteletURL+'&recId='+scriptContext.request.parameters.id;

  		var response = https.get({

  			url: url

  		});
  		
  		//location.reload();
    }
 // CREO UNA FUNZIONE CHE CHIAMA UNA RESTLET, LA QUALE A SUA VOLTA CHIAMA LA MAP/REDUCE
    function chiama_restlet(){
    	try {
    		//var dataFromRestlet = https
    		//SANDBOX:
    		//.get('/app/site/hosting/restlet.nl?script=1410&deploy=1');
    		// PRODUZIONE:
    		//.get('/app/site/hosting/restlet.nl?script=1403&deploy=1');
    		
    		// LINK RELATIVO: evita di dover fare la modifica da sandbox a produzione
    		var url = urlMod.resolveScript({
                scriptId: 'customscript_glm_rl_chiama_mapreduce',
                deploymentId: 'customdeploy_glm_rl_chiama_mapreduce',
                returnExternalUrl: false,
                params: {parametername: 'value'}
              });
    		alert('collegamento script chiamata:'+url);
             // CHIAMO LA RESTLET:
              var dataFromRestlet = https.get({url: url});
    		
    		console.log(dataFromRestlet.body);
    		//alert('Il processo di Inserimento seriali \u00E8 iniziato. Verranno inseriti a sistema '+quantita+' seriali a fronte di una quantit\u00E0 ordinata di '+quantita_ordinata);
    		alert('Assegnazione degli UPC Code, cominciata');
    	} catch (e) {
    	    log.error(e.name);
    	   // alert('Il processo di inserimento seriali \u00E8 gi\u00E0 stato avviato da un altro utente:\n '+e.name +
    	    //		'\n Si prega di attendere il termine del processo prima di avviarne un altro.');
    	    alert('Si \u00E8 verificato un errore!'); 
    	}
    	
    	log.debug({
    		title: 'dataFromRestlet:', 
    		details: dataFromRestlet
    		});			
    	
    }
    
 // Funzione che carica il pulsante legato alla suitelet:
    function beforeLoad_addButton(scriptContext) {
    	
    	log.debug({
			title: 'sono nello script'
		});
    	
        try
        {
            const objForm = scriptContext.form;
            // Recupero le informazioni necessariedal JSon scriptContext e da esso scopro come ottenere l'ID del record che sto considerando 
            const internalId = scriptContext.request.parameters.id
            
            const stSuiteletLinkParam = runtime.getCurrentScript().getParameter({
                name: 'custscript_link_SL_UPCcode' // Questo ID è quello del parametro, NON QUELLO DELLO SCRIPT!!!
            });

            // MOdalità di apertura del record
            type = scriptContext.type;
            
            log.debug({
    			title: 'internalId:',
    			details: internalId
    		});
            
            log.debug({
    			title: 'scriptContext:',
    			details: scriptContext
    		});
            
            log.debug({
    			title: 'type:',
    			details: type
    		});
            
            log.debug({
    			title: 'Link Suitelet:',
    			details: "window.open(\"" + stSuiteletLinkParam + "&ID_rec="+internalId+"\",\"suitletpopup\",\"width=800,height=600\")"
    		});
            
            if (type === 'view')
            {
                objForm.addButton({
                    id: 'custpage_SL_button',
                    label: 'Assegna UPC Code',
                    //functionName:  buttonCallSuitelet
                     functionName:  "window.open(\"" + stSuiteletLinkParam + "&ID_rec="+internalId+"\",\"suitletpopup\",\"width=800,height=600\")"
                });
                
                
                
                var url = urlMod.resolveScript({
                    scriptId: 'customscript_glm_rl_chiama_mapreduce',
                    deploymentId: 'customdeploy_glm_rl_chiama_mapreduce',
                    returnExternalUrl: false //,
                    // params: {parametername: 'value'}
                });
                
                url = 'https://7388971-sb1.restlets.api.netsuite.com'+url;
                log.debug({
        			title: 'url:',
        			details: url
        		});
                // https://7388971-sb1.restlets.api.netsuite.com/app/site/hosting/restlet.nl?script=1396&deploy=1&compid=7388971_SB1&parametername=value
        		
                //var dataFromRestlet = https.get({url: url});
        	
                
                var headerObj = {
                	    name: 'Accept-Language',
                	    value: 'en-us'
                	};
            	var response = https.get({
            	    url: 'https://7388971-sb1.restlets.api.netsuite.com/app/site/hosting/restlet.nl?script=1396&deploy=1',
            	    headers: headerObj
            	});
                
            /*    
             var dataFromRestlet = https
        		//SANDBOX:
        		.get('/app/site/hosting/restlet.nl?script=1396&deploy=1');
        		// PRODUZIONE:
        		//.get('/app/site/hosting/restlet.nl?script=1403&deploy=1');
        		
              */  
                
        		log.debug({
        			title: 'response:',
        			details: response
        		});
        		
        		
        		objForm.addButton({
                    id: 'custpage_RL_button',
                    label: 'POPOLA UPC Code',
                    functionName:  response
                     /*functionName:  urlMod.resolveScript({
				                         scriptId: 'customscript_glm_rl_chiama_mapreduce',
				                         deploymentId: 'customdeploy_glm_rl_chiama_mapreduce',
				                         returnExternalUrl: false,
				                         params: {parametername: 'value'}
				                    })*/
                });
        		
        		
        		
            } // fine if type view
        } catch (error)
        {
            log.error('beforeLoad_addButton', error.message);
        }
    }
 
    return({

    	beforeLoad: beforeLoad_addButton

  	});
    
});
