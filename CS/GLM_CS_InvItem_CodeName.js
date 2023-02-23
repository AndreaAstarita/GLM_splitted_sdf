/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
define(['N/currentRecord', 'N/error', 'N/log', 'N/record', 'N/search','N/query','N/https'],
/**
 * @param {currentRecord} currentRecord
 * @param {encode} encode
 * @param {error} error
 * @param {log} log
 * @param {record} record
 * @param {search} search
 */
function(currentRecord, error, log, record, search, query, https) {
    
    /**
     * Function to be executed after page is initialized.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.mode - The mode in which the record is being accessed (create, copy, or edit)
     *
     * @since 2015.2
     */

	function getHtmlElement(context){
		// PER DEFINIRE LA URL DELLA PAGINA CORRENTE: 
		var paginaCorrente = window.location.href;
		var contentRequest = https.get({
	        url: paginaCorrente
	    });
	    var contentDocument = contentRequest.body;
	    
	    log.debug({
			title: 'contentDocument: ', 
			details: contentDocument
		});
	}
	
	
	
	
	function getParameterFromURL(param) {
	    var query = window.location.search.substring(1);
	    
	    log.debug({
			title: 'window.location: ', 
			details: window.location
		});
	    
	    log.debug({
			title: 'window.location.search: ', 
			details: window.location.search
		});
	    
	    var vars = query.split("&");
	    for (var i = 0; i < vars.length; i++) {
	        var pair = vars[i].split("=");
	        if (pair[0] == param) {
	            return decodeURIComponent(pair[1]);
	        }
	    }
	    return (false);
	}
	
	// SE DECIDIAMO DI UTILIZZARE I NUMERI PURI SENZA 0 ALL'INIZIO, QUESTA FUNZIONE NON SERVE PI�
	// Parto dal codice progressivo con le prime 4 cifre gi� rimosse
	function CreaProgressivo(lastNum){
		//Converto il codice:
		number = lastNum - 0; //elimino gli 0
		newNum=number+1; //aggiungo una unit�
		newString=newNum.toString(); // riconverto in stringa
		// Calcolo gli zeri da aggiungere:
		L_string=newString.length;
		nZeri=5-L_string;
		// Aggiungo gli zeri necessari
		for (var i = 0; i < nZeri; i++){
			newString='0'+newString;
		}
		return newString;
	}
	
	
	function CreaCodice(dataSearch, lastNum){
		log.debug('dataSearch: ' + dataSearch);
		var cmdArray = dataSearch.split(" - ");
		//var cmdArray = dataSearch.substring(0, 1);
		// Estraggo gli elementi della gerarchia:
		EL1=cmdArray[0];
		log.debug('EL1: ' + EL1);
		EL2=cmdArray[1].split(" : ")[1];
		log.debug('EL2: ' + EL2);
		// Richiamo la funzione:
		progressivo= CreaProgressivo(lastNum);
		log.debug('progressivo: ' + progressivo);
		codice= String(EL1+EL2+progressivo);
		log.debug('codice: ' + codice);
		
		return codice;
	}
	
	// Inventory = itemtype=InvtPart&subtype=&isserialitem=F&islotitem=F
	// Kit/package = itemtype=Kit&subtype=&isserialitem=F&islotitem=F
	// Assembly = itemtype=Assembly&subtype=&isserialitem=F&islotitem=F
	// Non-Inventory = itemtype=NonInvtPart&subtype=Purchase&isserialitem=F&islotitem=F
	//					itemtype=NonInvtPart&subtype=Resale&isserialitem=F&islotitem=F
	// Service =   itemtype=Service&subtype=Purchase&isserialitem=F&islotitem=F
	// Lot Numbered, subtype degli Inventory Item = itemtype=InvtPart&subtype=&isserialitem=F&islotitem=T
	// Lot Numbered, subtype degli Assembly/Bill of materials: itemtype=Assembly&subtype=&isserialitem=F&islotitem=T
	
	function CreaCodiceGLM(categoria, classe, stagione, genere, anno, lastNum){
		log.debug('dataSearch: ' + categoria);
		var cod_class = classe.split(" ");
		//var cmdArray = categoria.split(" - ");
		var cmdArray = categoria.substring(0, 2);
		// Estraggo gli elementi della gerarchia:
		EL1=cod_class[0];
		//alert('EL1:'+EL1)
		EL2=stagione;
		EL3=genere.substr(0,1);
		EL4=anno;
		//EL5=cmdArray[0];
		EL5=cmdArray;
		log.debug('EL1: ' + EL1);		
		// Richiamo la funzione:
		progressivo= lastNum+1;
		log.debug('progressivo: ' + progressivo);
		
		// COMPOSIZIONE DEL CODICE:
		codice= String(EL1+EL2+EL3+EL4+EL5+progressivo);
		log.debug('codice: ' + codice);
		
		return codice;
	}
	
	// CODICI RECORDTYPE E CAMPI:
	/*
	 * RecordType: inventoryitem
	 * 
	 * DISPLAY NAME/CODE: displayname
	 * ITEM NAME/NUMBER: itemid
	 * HIERARCHY NODE: hierarchynode
	 * 				   hierarchynodeid
	 * parentnode 
	 * hierarchynode
	 * 
	 * SALES DESCRIPTION: salesdescription
	 * DESCRIPTION: description
	 * PURCHASE DESCRIPTION: purchasedescription
	 * */
	// Link tra Inventory Item e Merchandise Hierarchy:
	/*
	 * Inventory Item (hierarchynode) --> Merchandise Hierarchy(Internal ID)
	 * */
	
function Lunghezza_max_Item(prefix, type){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        " i.itemid as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  SUBSTR(i.itemid, 8,2) = '"+ prefix +"' "+
	        "  AND i.parent IS NULL and length(i.itemid) = (SELECT MAX(length(itemid)) FROM item WHERE SUBSTR(itemid, 8,2) = '"+ prefix +"')"+
	        "  order by i.id ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		//alert('Query lunghezza Item/name: '+sql_check)
		log.debug({
			title: 'Query lunghezza Item/name:', 
			details: sql_check
		});
		
		log.debug({
			title: 'Risultato query ultimo progressivo: ', 
			details: results_check
		});
		
		var l_stringa ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			l_stringa = row.value.getValue(0);
			//alert('Lunghezza stringa max: '+l_stringa)
			
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		// --------------------------------------- //
		return l_stringa;
	}
	
function Estrazione_Ultimo_Progressivo(prefix, type){
		
		// Query per verificare il numero di seriali:
		var sql_check =
	        "SELECT " +
	        //" i.id, i.displayname,  MAX(TO_NUMBER(SUBSTR(i.displayname, 4))) as disp, SUBSTR(i.displayname, 1,3) as prefix " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo.
	        " MAX(TO_NUMBER(SUBSTR(i.itemid, 10))) as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  SUBSTR(i.itemid, 8,2) = '"+ prefix +"' "+
	        "  AND i.parent IS NULL"+
	        "  order by i.id ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		//alert('Scrittura query ultimo progressivo: '+sql_check)
		log.debug({
			title: 'Risultato query ultimo progressivo: ', 
			details: sql_check
		});
		//alert('Scrittura query ultimo progressivo: '+results_check)
		
		log.debug({
			title: 'Risultato query ultimo progressivo: ', 
			details: results_check
		});
		
		var progressivo ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			progressivo = row.value.getValue(0);
			//alert('Progressivo: '+progressivo)
			
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		// --------------------------------------- //
		return progressivo;
	}
	
	function Estrazione_Ultimo_Progressivo_Multi(prefix, type){
		// custitem_glm_codice_vecchio : se sono vecchi � 'T' altrimenti � 'F'
		// Query per verificare il numero di seriali:
		//alert('Prefisso: '+ prefix);
		var sql_check =
	        "select MAX (disp) FROM (SELECT " +
	        //" i.id, i.displayname,  MAX(TO_NUMBER(SUBSTR(i.displayname, 4))) as disp, SUBSTR(i.displayname, 1,3) as prefix " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo.
	        " TO_NUMBER(CASE WHEN i.custitem_glm_codice_vecchio = 'F' " +
						"	THEN SUBSTR(i.itemid, 10)"+
						"	ELSE SUBSTR(i.itemid, 8,3)"+
						"	END) as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  DECODE(i.custitem_glm_codice_vecchio, 'F', SUBSTR(i.itemid, 8,2), 'T', SUBSTR(i.itemid, 6,2)) = '"+ prefix +"' "+
	        "  AND i.parent IS NULL"+
	        "  order by i.id DESC) ";
		
		var results_check = query.runSuiteQL({
    	      query: sql_check
    	});
		//alert('Scrittura query ultimo progressivo: '+sql_check)
		log.debug({
			title: 'Risultato query ultimo progressivo: ', 
			details: sql_check
		});
		//alert('Scrittura query ultimo progressivo: '+results_check)
		
		log.debug({
			title: 'Risultato query ultimo progressivo: ', 
			details: results_check
		});
		
		var progressivo ='';
		// Per usare una query bisogna usare la funzione iterator()
		results_check.iterator().each(function(row) {
			progressivo = row.value.getValue(0);
			//alert('Progressivo: '+progressivo)
			
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		// --------------------------------------- //
		return progressivo;
	}
	
	
	
function Estrazione_Ultimo_Progressivo_Comp(prefix, type){
		//alert('Prefisso: '+prefix) //CHECK_PROD
		// Query per verificare il numero di seriali:
		var query_max_nuovo =
	        "SELECT " +
	        //" i.id, i.displayname,  MAX(TO_NUMBER(SUBSTR(i.displayname, 4))) as disp, SUBSTR(i.displayname, 1,3) as prefix " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo.
	        " MAX(TO_NUMBER(SUBSTR(i.itemid, 10))) as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  SUBSTR(i.itemid, 8,2) = '"+ prefix +"' "+
	        "  AND i.parent IS NULL"+
	        "  AND i.custitem_glm_codice_vecchio ='F'"+
	        "  order by i.id ";
		
		var query_max_vecchio =
	        "SELECT " +
	        //" i.id, i.displayname,  MAX(TO_NUMBER(SUBSTR(i.displayname, 4))) as disp, SUBSTR(i.displayname, 1,3) as prefix " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo.
	        " MAX(TO_NUMBER(SUBSTR(i.itemid, 8))) as disp " +  // ATTENTIONE: SE SCRIVO internalid non lo prende perch� non � una saved search. ignoro il motivo. 
	        " FROM " +
	        "  item as i" +
	        " WHERE " +
	        "  SUBSTR(i.itemid, 6,2) = '"+ prefix +"' "+
	        "  AND i.parent IS NULL"+
	        "  AND i.custitem_glm_codice_vecchio ='T'"
	        "  order by i.id ";
		
		//alert('query_max_nuovo: '+query_max_nuovo);
		var results_nuovo = query.runSuiteQL({
    	      query: query_max_nuovo
    	});
		//alert('results_nuovo: '+results_nuovo);
		
		//alert('query_max_vecchio: '+query_max_vecchio);
		var results_vecchio = query.runSuiteQL({
  	      query: query_max_vecchio
		});
		//alert('results_vecchio: '+results_vecchio);
		
		
		
		//alert('Scrittura query max vecchio: '+query_max_vecchio)
		//alert('Scrittura query max nuovo: '+query_max_nuovo)
		
		var progressivo ='';
		var max_nuovo ='';
		var max_vecchio ='';
		
		// Per usare una query bisogna usare la funzione iterator()
		results_nuovo.iterator().each(function(row) {
			max_nuovo = row.value.getValue(0);
			//alert('max_nuovo: '+max_nuovo);
			
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		
		results_vecchio.iterator().each(function(row) {
			max_vecchio = row.value.getValue(0);
			//alert('max_vecchio: '+max_vecchio)
			
            //log.debug('Id: ' +row.value.getValue(0)+ '\n DisplayName: ' + row.value.getValue(1)+' \nProgressivo: '+row.value.getValue(2));
            return true; 
	    });
		
		// Seleziono il massimo tra i 2:
		if(max_vecchio>max_nuovo){
			progressivo=max_vecchio
		}else {
			progressivo=max_nuovo
		}
		//alert('progressivo: '+ progressivo);
		// --------------------------------------- //
		return progressivo;
	}
	
	
	
	
	
	
	// DEFINISCO LE VARIABILI DA USARE IN TUTTE LE FUNZIONI:
	var mode='';
	var type='inventoryitem';
	var DisplayNameCode='';
	var itemid='';
	var s_description='';
	
    function pageInit(scriptContext) {
    	
        
    	
        // alert('hierarchynodeV_inv: '+hierarchynodeV_inv);
    	var itemid = scriptContext.currentRecord.getField({ fieldId: 'itemid'});
    	// itemid.isDisabled = true;    	
    	mode = scriptContext.mode;
    	//alert('mode: '+mode);
    	var hierar = scriptContext.currentRecord.getSublistField('hierarchyversions', //sublist
					    										'hierarchynode', // field
					    										0); 
    	
    	var hierarV = scriptContext.currentRecord.getSublistValue({
			sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
			fieldId: 'hierarchynode',
			line:0
	    });
    	
    	//alert('hierarV: ' + hierarV);
    	var version = scriptContext.currentRecord.getSublistField({
 			sublistId: 'hierarchyversions', 
 			fieldId: 'isincluded',
 			line: 0
 	    })
    	
    	
    	//var p_descr=scriptContext.currentRecord.getField({ fieldId: 'purchasedescription'});
    	
    	if(mode=='create'){
    		hierar.isDisabled = false;
    		itemid.isDisabled = true;
    		//p_descr.isDisabled = true; // la purchase description deve essere bloccata quando creo l'Item perch� settata uguale alla sales
    	}
    	else if(mode=='edit'){
    		version.isDisabled = true;
    		
    		/*
    		var internalId = scriptContext.currentRecord.id;
            
            alert('id interno: ' + internalId);
            
            // PER VISUALIZZARE I VALORI DELLE SUBLIST NELLA INIT NON POSSO USARE IL CURRENT RECORD MA DEVO CARICARE LO STESSO RECORD E USARE QUEL VALORE.
            // IGNORO IL MOTIVO.
            var inv_record = record.load({
                type: 'inventoryitem',
                id: internalId,
                isDynamic: true
            });
        	
            // alert('inv_record: ' + inv_record);
            
            var hierarchynodeV_inv = inv_record.getSublistValue({
    			sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
    			fieldId: 'hierarchynode',
    			line:0
    	    });
    		alert('hierarchynodeV_inv: '+ hierarchynodeV_inv);
    		*/
    		if(hierarV == 14){
     	    	itemid.isDisabled = false;
     	    }else{
     	    	itemid.isDisabled = true;	
     	    }
    		
    		hierar.isDisabled = true;
    		
    	} // FINE EDIT MODE
    	
    }

    /**
     * Function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @since 2015.2
     */
   
    
    
    function fieldChanged(scriptContext) {
    	////alert("Sto modificando qualcosa.");
    }

    /**
     * Function to be executed when field is slaved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     *
     * @since 2015.2
     */
    function postSourcing(scriptContext) {
    	

    }

    /**
     * Function to be executed after sublist is inserted, removed, or edited.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function sublistChanged(scriptContext) {
    	
    	var itemid = scriptContext.currentRecord.getField({ fieldId: 'itemid'});
    	
    	var hierarchynodeV = scriptContext.currentRecord.getCurrentSublistValue({
			sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
			fieldId: 'hierarchynode'
	    });
    	
    	var hierarchynodeT = scriptContext.currentRecord.getCurrentSublistText({
 			sublistId: 'hierarchyversions', 
 			fieldId: 'hierarchynode'
 	    });
 	   
 	    if(hierarchynodeV == 14){
 	    	itemid.isDisabled = false;
 	    }else{
 	    	itemid.isDisabled = true;	
 	    }
    }

    /**
     * Function to be executed after line is selected.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @since 2015.2
     */
    function lineInit(scriptContext) {
    	
    }

    /**
     * Validation function to be executed when field is changed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     * @param {string} scriptContext.fieldId - Field name
     * @param {number} scriptContext.lineNum - Line number. Will be undefined if not a sublist or matrix field
     * @param {number} scriptContext.columnNum - Line number. Will be undefined if not a matrix field
     *
     * @returns {boolean} Return true if field is valid
     *
     * @since 2015.2
     */
    function validateField(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is committed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateLine(scriptContext) {

    }

    /**
     * Validation function to be executed when sublist line is inserted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateInsert(scriptContext) {

    }

    /**
     * Validation function to be executed when record is deleted.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateDelete(scriptContext) {

    }

    /**
     * Validation function to be executed when record is saved.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @returns {boolean} Return true if record is valid
     *
     * @since 2015.2
     */
    function saveRecord(scriptContext) {
    	//alert('sono nel save');//CHECK_PROD
    	log.debug('sono nel save'); //Access result from here
    	//var mode = scriptContext.mode;
    	log.debug('sono in modalit�: '+mode); //Access result from here
    	////alert('mode: '+mode);
    	
    	 var ItemType = getParameterFromURL('itemtype');
    	 var ItemSubType = getParameterFromURL('subtype');
    	 
    	// QUESTI FLAG DEVONO ESSERE SETTATI A TRUE DI DEFAULT: 
  		/*
		scriptContext.currentRecord.setValue({ fieldId: 'usebins',
    	    	value: true,
     	    ignoreFieldChange: true,
     	    forceSyncSourcing: true
     	    });
  		scriptContext.currentRecord.setValue({ fieldId: 'custitem_wmsse_mix_lot',
    	    	value: true,
     	    ignoreFieldChange: true,
     	    forceSyncSourcing: true
     	    });
  		scriptContext.currentRecord.setValue({ fieldId: 'custitem_wmsse_mix_item',
    	    	value: true,
     	    ignoreFieldChange: true,
     	    forceSyncSourcing: true
     	    });
  		*/
		scriptContext.currentRecord.setValue({ fieldId: 'location',
		  	value: 5,
			ignoreFieldChange: true,
			forceSyncSourcing: true
		});
  		// alert('usebins: '+scriptContext.currentRecord.getValue({ fieldId: 'usebins'}));
  		
    	 
    	// Questo deve funzionare solo in Create
    	if (mode == 'create'){
    		//alert('sono Create del save');//CHECK_PROD
    		log.debug('sono Create del save');
    		
    		/*
    		 * NUOVA LOGICA DA IMPLEMENTARE 
    		 * PER ASSEMBLY E KIT/PACKAGE: description
    		 * PER TUTTI GLI ALTRI: se � presente la salesdescription prendo quella, 
    		 * 						altrimenti la purchase description
    		 * */
    		
    		// DEFINISCO UN SOLO CASO PER LA DESCRIPTION: 
     		
 			if(scriptContext.currentRecord.getValue({ fieldId: 'salesdescription'})){
 				if(scriptContext.currentRecord.getValue({ fieldId: 'salesdescription'})!=''){
 	     			// Estraggo il valore della Sales Description:
 	             	    s_description =  scriptContext.currentRecord.getValue({ fieldId: 'salesdescription'});
 	             	    log.debug('s_description esiste');
 	     			}
 	     			else{
 	     				s_description =  scriptContext.currentRecord.getValue({ fieldId: 'purchasedescription'});
 	     				log.debug('s_description NON esiste');
 	     			}
 			} // esistenza salse description
 			else{
 				s_description =  scriptContext.currentRecord.getValue({ fieldId: 'purchasedescription'});
     				log.debug('s_description NON esiste');
 			}
 			//alert('s_description in create:'+s_description);//CHECK_PROD
    		log.debug('s_description in create:'+s_description);
    		
    		
    		// Estraggo i valori dalla sublist 
    		// - ATTENTIONE: se non uso il comando "getCurrentSublistValue" ma uso 'currentRecord.getValue' non funziona!!! 
    		// Perch� � un campo della sublist e non della testata.
    		var version = scriptContext.currentRecord.getCurrentSublistText({
     			sublistId: 'hierarchyversions', 
     			fieldId: 'isincluded'
     	    })
     	    log.debug('version: '+version);
    	    //alert('version: '+version);
    		/*
    		if(!version){
    			alert('ATTENTIONE: devi selezionare il flag INCLUDED IN VERSION nella subtab -Merchandise Hierarchy- .');
    			return false;
    		}
    		*/
    		var hierarchynodeV = scriptContext.currentRecord.getCurrentSublistValue({
    			sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
    			fieldId: 'hierarchynode'
    	    });
    		
    		// MATERIE PRIME: 14
    		//alert('hierarchynodeV: '+ hierarchynodeV);
    		//alert('hierarchynodeV: '+ hierarchynodeV);//CHECK_PROD
    	    
    	    // SE L'UTENTE NON DEFINISCE IL CAMPO, scatta l'errore
    	    if (!hierarchynodeV || !version){
    			alert('Inserisci la categoria merceologica nel campo NODO GERARCHIA della tabella Gerarchia Merchandising e spunta il campo INCLUDI IN VERSIONE.');
    			return false;
    	    }
    	    else{
    	    	var hierarchynodeT = scriptContext.currentRecord.getCurrentSublistText({
        			sublistId: 'hierarchyversions', 
        			fieldId: 'hierarchynode'
        	    });
        	    /*
        	    if(!hierarchynodeT){
        	    	alert('ATTENTIONE: devi selezionare lo HIERARCHY NODE nel subtab -Merchandise Hierarchy- .');
        			return false;
        		}
        	    */
    	    	
        	    //var hierarchynodeT_Arr = hierarchynodeT.split(" - ");
    	    	// Estraggo il prefisso dallo hierarchy Node:
        	    //hierarchynodeT_pref=hierarchynodeT_Arr[0];
    	    	var hierarchynodeT_pref = hierarchynodeT.substring(0, 2);
    	    	
    	    	//alert('hierarchynodeT_pref: '+hierarchynodeT_pref);//CHECK_PROD
        	    
        	    log.debug('hierarchynodeT_pref: '+hierarchynodeT_pref);
        	    
        	    //alert('hierarchynodeV: '+hierarchynodeV+' hierarchynodeT: '+hierarchynodeT);
        	    
    	    	
    	    	
    	    	// IN CASO DI MATERIE PRIME:
    	    	// if(hierarchynodeT_pref == '15'){
    	    	if(hierarchynodeV == 14){
    	    		// alert('Hai selezionato le materie prime!');
    	    		// Setto il flag HierarchyVersion: se non lo setto, il valore del Hierarchy node non viene riportato
	          	     scriptContext.currentRecord.setCurrentSublistValue({
	          	    	    sublistId: 'hierarchyversions',
	          	    	    fieldId: 'isincluded',
	          	    	    value: true // Per settare il flag a True non va bene mettere la 'T' ma devo mettere true
	          	     });
	          	     log.debug('settato il flag isincluded');
              	   
    	    		return true;
    	    	}
    	    	else{ // IN TUTTI I CASI ESCLUSE LE MATERIE PRIME:
    	    		// var LMax_ItemName = Lunghezza_max_Item(hierarchynodeT_pref,ItemType)
    	    		//alert('prima di Estrazione_Ultimo_Progressivo_Comp');//CHECK_PROD
            	    
	       	    	var lastNum=Estrazione_Ultimo_Progressivo_Comp(hierarchynodeT_pref,ItemType); // La colonna 2 � quella che mi serve, cio� la codifica numerica
	           	        
	           	    // Se non trova il progressivo parte da 0
	       	    	if(!lastNum){
	       	    		lastNum=0
	       	    	}
	       	    	//alert('dopo Estrazione_Ultimo_Progressivo_Comp: ' + lastNum);//CHECK_PROD
            	     
	       	    	 //alert('lastNum:'+lastNum);
	       	    	 
	       	    	 // Estraggo tutti i campi che mi servono per generare il codice:
	       	    	 // brand =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_brand'});
	       	    	 stagione =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_stagione'});
	       	    	 genere =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_genere'});
	       	    	 anno =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_anno'});
	       	    	 classe =  scriptContext.currentRecord.getText({ fieldId: 'class'});
	       	    	 
	       	    	 if(!stagione || !genere || !anno || !classe ){
		       	          alert('I campi Brand, Stagione, Genere, Anno sono obbligatori per tutti i prodotti finiti.');
		       	          return false;
	       	    	 }
	       	    	 
	           	     // Lancio la funzione: 
	           	     DisplayNameCode = CreaCodiceGLM(hierarchynodeT, classe, stagione, genere, anno, lastNum);  
	           	     log.debug('appena creato il codice');
	           	     
	           	     //alert(DisplayNameCode);
	           	     
	           	     // Per Glimmed il display Name viene creato a mano e quindi associato alle varie descrizioni
	           	     /*
	           	     scriptContext.currentRecord.setValue({
	           	    	    fieldId: 'displayname',
	           	    	    value: DisplayNameCode,
	           	    	    ignoreFieldChange: true,
	           	    	    forceSyncSourcing: true
	           	     });
	           	     */
	           	     
	           	     // Copio il Display name nelle varie descrizioni:
	           	     var display_Value = scriptContext.currentRecord.getValue({
	        	    	    fieldId: 'displayname',
	        	    	 });
	           	     scriptContext.currentRecord.setValue({ fieldId: 'salesdescription',
	           	    	value: display_Value,
	        	    	    ignoreFieldChange: true,
	        	    	    forceSyncSourcing: true
	        	    	    });
	              	    	
              	     scriptContext.currentRecord.setValue({ fieldId: 'purchasedescription',
              	    	value: display_Value,
        	    	    ignoreFieldChange: true,
        	    	    forceSyncSourcing: true
        	    	    });
	              	     	
	           	     //scriptContext.currentRecord.setValue('displayname', DisplayNameCode);
	           	     log.debug('assegnato il display name');
	           	   //Assegno all'UPC code il valore del DisplayName:
	           	    // scriptContext.currentRecord.setValue('upccode', DisplayNameCode);
	           	     
	           	  // Setto il flag HierarchyVersion: se non lo setto, il valore del Hierarchy node non viene riportato
	           	     scriptContext.currentRecord.setCurrentSublistValue({
	           	    	    sublistId: 'hierarchyversions',
	           	    	    fieldId: 'isincluded',
	           	    	    value: true // Per settare il flag a True non va bene mettere la 'T' ma devo mettere true
	           	     });
	           	     log.debug('settato il flag isincluded');
	           	     //scriptContext.currentRecord.setValue('salesdescription', 'DESCRIZIONE STANDARD');
	           	    
	           	     
	           	     log.debug('settata la descrizione');
	           	     // Assegno il valore dell' ITEM NAME/CODE: per GLimmed non metto la descrizione
	           	     itemid=DisplayNameCode;
	           	     //scriptContext.currentRecord.setValue('itemid', itemid);
	           	     scriptContext.currentRecord.setValue({
	   	            	     fieldId: 'itemid',
	   	     	    	     value: itemid,
	   	     	    	     ignoreFieldChange: true,
	   	     	    	     forceSyncSourcing: true
	   	     	     });
	           	     
	           	     log.debug('settato itemname');
	           	    
	           	     // ----------------------------------------- PROVE VALORI MATRIX:
	           	     
	           	    // var matrixtemplate = scriptContext.currentRecord.getValue({ fieldId: 'matrixitemnametemplate'});
	           	    // var matrixtype = scriptContext.currentRecord.getValue({ fieldId: 'matrixtype'});
	           	    // var colori = scriptContext.currentRecord.getValue({ fieldId: 'custitem_colori'});
	           	    // var taglie = scriptContext.currentRecord.getValue({ fieldId: 'custitem_taglie'});
	           	     
	           	     ////alert('matrixItems_colori: '+colori+' matrixItems_taglia: '+taglie);
	           	     ////alert('matrixtemplate: '+matrixtemplate+' matrixtype: '+matrixtype);
	           	     
	           	  // Setto i campi matrice: 
	                	var matrixtemplate ='{itemid}-{custitem_colori}{custitem_taglie}';
	            		scriptContext.currentRecord.setValue({ fieldId: 'matrixitemnametemplate',
	            	   	    	value: matrixtemplate,
	            	    	    ignoreFieldChange: true,
	            	    	    forceSyncSourcing: true
	            	    	    });
	           	    
	            		alert('Attenzione: ricorda di premere il pulsante Assegna Bar Code nello step successivo, dopo aver cliccato il pulsante Modifica del record padre.');
	           	    
	           	     // da inserire sempre, altrimenti non salva
	           	     return true;
    	    	} // FINE ESCLUSIONE MATERIE PRIME
    
    	    } // Fine check sullo hierarchy node
    	 
    	}
    	else if(mode == 'edit'){
    		
    	    // Estraggo il valore della Sales Description:
    	    //s_description =  scriptContext.currentRecord.getValue({ fieldId: 'salesdescription'});
    		
    		//var pageHTML = getHtmlElement(scriptContext);
    		
    		display_Value=scriptContext.currentRecord.getValue({ fieldId:'displayname'});
    		
    		parent=scriptContext.currentRecord.getValue({ fieldId:'parent'});
    		
    		// LA MODIFICA DEVE AVVENIRE SOLO SE SONO SU UN RECORD PADRE
    		if(!parent){
    			//alert('sono il padre');

				var hierarchynodeV = scriptContext.currentRecord.getSublistValue({
	    			sublistId: 'hierarchyversions', // Questa sublist NON C'� NELLA DOCUMENTAZIONE
	    			fieldId: 'hierarchynode',
	    			line:0
	    	    });
				
				//alert('hierarchynodeV: '+hierarchynodeV);
				
    			var hierarchynodeT = scriptContext.currentRecord.getSublistText({
        			sublistId: 'hierarchyversions', 
        			fieldId: 'hierarchynode',
        			line:0
        	    });
    			//alert('hierarchynodeT:'+hierarchynodeT);
    			
    			if(!hierarchynodeT){
        			alert('ATTENTIONE: devi selezionare lo HIERARCHY NODE nel subtab -Merchandise Hierarchy- .');
        			return false;
        		}
    			
    			//alert('hierarchynodeT:'+hierarchynodeT);
        	    //var hierarchynodeT_Arr = hierarchynodeT.split(" - ");
    			// Estraggo il prefisso dallo hierarchy Node:
        	    //hierarchynodeT_pref=hierarchynodeT_Arr[0];
    			var hierarchynodeT_pref = hierarchynodeT.substring(0, 2);
    			
        	    //alert('hierarchynodeT_pref:'+hierarchynodeT_pref);
        	    //alert('hierarchynodeT_pref: '+hierarchynodeT_pref);
        	    log.debug('hierarchynodeT_pref: '+hierarchynodeT_pref);
        	    
    	    	
    	    	 // Estraggo tutti i campi che mi servono per generare il codice:
    	    	// brand =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_brand'});
    	    	 stagione =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_stagione'});
    	    	 genere =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_genere'});
    	    	 anno =  scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_anno'});
    	    	 	
    	    	 classe =  scriptContext.currentRecord.getText({ fieldId: 'class'});
    	    	 
    	    	 if(hierarchynodeV != 14){
    	    		 if(!stagione || !genere || !anno || !classe ){
   	       	          alert('I campi Brand, Stagione, Genere, Anno sono obbligatori per tutti i prodotti finiti.');
   	       	          return false;
         	    	 }
    	    		 log.debug({
    	    	     		title: 'classe:', 
    	    	     		details: classe
    	    	     	 });
    	    	    	 
    	    	    	 
    	    	    	 // scriptContext.currentRecord.getText({ fieldId: 'custitem_glm_codice_vecchio'});
    	    	    	  
    	    	    	 var itemId = scriptContext.currentRecord.getValue({fieldId: 'itemid'});
    	    	    	 
    	    	    	 var flag_codifica = scriptContext.currentRecord.getValue({fieldId: 'custitem_glm_codice_vecchio'});
    	    	    	 
    	    	    	 // IN JAVASCRIPT LA SUBSTR PARTE DA 0 MENTRE IN SQL PARTE DA 1!!! Che palle!
    	    	    	 //alert('itemId.substr(5,2):'+itemId.substr(5,2));
    	    	    	 //alert('itemId.substr(7,2):'+itemId.substr(7,2));
    	    	    	 //alert('flag_codifica: '+flag_codifica);
    	    	    	 // CASO ARTICOLI VECCHI:
    	    	    	 
    	    	    	 //if(itemId.substr(5,2)== hierarchynodeT_pref){
    	    	    	 if(flag_codifica==true){
    	    	    	 	lastNum = parseInt(itemId.substr(7), 10)-1;
    	    	    		 //alert('lastNum: '+lastNum);
    	    	    	 }
    	    	    	 // CASO ARTICOLI NUOVI:
    	    	    	 //else if(itemId.substr(7,2)== hierarchynodeT_pref){
    	    	    	 else if(flag_codifica==false){
    	    	    	 	 lastNum = parseInt(itemId.substr(9), 10)-1;
    	    	    		 //alert('lastNum: '+lastNum); 
    	    	    		// Lancio la funzione: 
    	        		     DisplayNameCode = CreaCodiceGLM(hierarchynodeT, classe, stagione, genere, anno, lastNum);  
    	        		     log.debug('appena creato il codice');
    	        		     
    	        		     //alert(DisplayNameCode);
    	        		     // Riassegno l'ItemName:
    	        		     scriptContext.currentRecord.setValue({
    	                	     fieldId: 'itemid',
    	         	    	     value: DisplayNameCode,
    	         	    	     ignoreFieldChange: true,
    	         	    	     forceSyncSourcing: true
    	        		     });
    	    	    	 }
    	    		 
    	    		 
    	    	 } // SE DIVERSO DA MATERIE PRIME
    	    	 
    		} // CONDIZIONE SUL PADRE
    		
    		scriptContext.currentRecord.setValue({ fieldId: 'salesdescription',
    	    	value: display_Value,
 	    	    ignoreFieldChange: true,
 	    	    forceSyncSourcing: true
 	    	    });
       	    	
	   	    scriptContext.currentRecord.setValue({ fieldId: 'purchasedescription',
	   	    	value: display_Value,
	    	    ignoreFieldChange: true,
	    	    forceSyncSourcing: true
	    	    });
   	     	
	   	// Setto i campi matrice: 
	     	var matrixtemplate ='{itemid}-{custitem_colori}{custitem_taglie}';
	 		scriptContext.currentRecord.setValue({ fieldId: 'matrixitemnametemplate',
	 	   	    	value: matrixtemplate,
	 	    	    ignoreFieldChange: true,
	 	    	    forceSyncSourcing: true
	 	    	    });
	    	
	    	return true;
	   	    
    	} // EDIT MODE
    	
    	
    	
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

    return {
        pageInit: pageInit,
        //chiama_restlet: chiama_restlet,
        //fieldChanged: fieldChanged,
        //postSourcing: postSourcing,
        sublistChanged: sublistChanged,
        //lineInit: lineInit,
        //validateField: validateField,
        //validateLine: validateLine,
        //validateInsert: validateInsert,
        //validateDelete: validateDelete,
        saveRecord: saveRecord
    };
    
});
